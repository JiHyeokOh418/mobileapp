import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BackHandler, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import CloudSweep, { CLOUD_VARIANT_COUNT, type TransitionDirection } from './CloudSweep';

/**
 * cloud    : 홈·대화·기록끼리. 구름이 덮고 → 전환 → 반대편으로 빠짐
 * toRoom   : 마이룸으로. 검게 어두워지고 → 전환 → 밝아지며 마이룸이 걸어 들어옴
 * fromRoom : 마이룸에서 나갈 때. 하얗게 바래고 → 구름(좌→우)이 덮고 → 전환 → 걷힘
 */
export type TransitionKind = 'cloud' | 'toRoom' | 'fromRoom';

export interface TransitionRequest {
  kind: TransitionKind;
  direction: TransitionDirection;
  /** 화면이 다 덮인 순간에 한 번 실행된다 */
  navigate: () => void;
}

interface TabTransitionContextValue {
  startTransition: (req: TransitionRequest) => void;
  /** 직전 전환이 toRoom 이었으면 true 를 한 번만 돌려준다 (마이룸 걸어 들어오기 재생 여부) */
  consumeWalkIn: () => boolean;
}

const CLOUD_IN_MS = 350;
const CLOUD_OUT_MS = 350;
const WHITE_FADE_MS = 250;
/** 흰 막은 다 하얗게 하지 않는다: 흰 구름이 흰 배경에 묻히지 않게 */
const WHITE_PEAK = 0.8;
const BLACK_FADE_MS = 300;
/** 동작 줄이기 설정일 때: 구름·흔들림 없이 짧은 페이드만 */
const REDUCED_FADE_MS = 150;

const ease = Easing.inOut(Easing.quad);
/** 페이드는 동작 줄이기 설정에서도 그대로 재생 (아니면 순간 전환이 되어 덮기 전에 화면이 바뀜) */
const timing = (duration: number) => ({ duration, easing: ease, reduceMotion: ReduceMotion.Never });

const TabTransitionContext = createContext<TabTransitionContextValue | null>(null);

export function useTabTransition(): TabTransitionContextValue {
  const value = useContext(TabTransitionContext);
  if (!value) throw new Error('useTabTransition 은 TabTransitionProvider 안에서만 쓸 수 있어요');
  return value;
}

interface ActiveTransition {
  kind: TransitionKind;
  direction: TransitionDirection;
}

/**
 * 메인 탭 전환 연출. 탭 화면·탭바 위를 통째로 덮는 레이어를 그리고,
 * 요청받은 navigate 는 화면이 완전히 덮인 순간에 실행한다 (바뀌는 순간이 보이지 않게).
 * 연출 중에는 터치를 막고, 새 요청은 무시한다.
 */
export default function TabTransitionProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState<ActiveTransition | null>(null);
  const busy = useRef(false);
  const walkInPending = useRef(false);
  const pending = useRef<TransitionRequest | null>(null);

  const cloudProgress = useSharedValue(0);
  const whiteOpacity = useSharedValue(0);
  const blackOpacity = useSharedValue(0);
  // 구름 방향은 애니메이션과 같은 순간에 바뀌어야 해서(렌더를 기다리면 한두 프레임 반대쪽에서 출발) shared value 로 둔다
  const cloudDirection = useSharedValue<TransitionDirection>('ltr');
  // 이번 전환에 지나갈 구름 (매번 무작위)
  const cloudVariant = useSharedValue(0);

  const finish = useCallback(() => {
    pending.current = null;
    busy.current = false;
    setActive(null);
  }, []);

  /** 다 덮인 뒤: 이동하고, 새 화면이 그려질 때까지 두 프레임 기다렸다가 걷어 낸다 */
  const onCovered = useCallback(() => {
    const req = pending.current;
    const uncover = () => {
      if (reducedMotion || !req) {
        whiteOpacity.set(withTiming(0, timing(REDUCED_FADE_MS)));
        blackOpacity.set(withTiming(0, timing(REDUCED_FADE_MS), () => scheduleOnRN(finish)));
      } else if (req.kind === 'toRoom') {
        blackOpacity.set(withTiming(0, timing(BLACK_FADE_MS), () => scheduleOnRN(finish)));
      } else {
        whiteOpacity.set(withTiming(0, timing(CLOUD_OUT_MS)));
        cloudProgress.set(withTiming(1, timing(CLOUD_OUT_MS), () => scheduleOnRN(finish)));
      }
    };
    try {
      if (req?.kind === 'toRoom') walkInPending.current = true;
      req?.navigate();
    } finally {
      // navigate 는 이동을 요청만 하고 새 화면은 그 뒤에 그려진다 (처음 여는 탭은 더 오래 걸림)
      requestAnimationFrame(() => requestAnimationFrame(uncover));
    }
  }, [reducedMotion, whiteOpacity, blackOpacity, cloudProgress, finish]);

  const startTransition = useCallback(
    (req: TransitionRequest) => {
      if (busy.current) return;
      busy.current = true;
      pending.current = req;
      cloudProgress.set(0);
      // 마이룸에서 나갈 때는 방향 고정 (좌→우)
      cloudDirection.set(req.kind === 'fromRoom' ? 'ltr' : req.direction);
      cloudVariant.set(Math.floor(Math.random() * CLOUD_VARIANT_COUNT));
      whiteOpacity.set(0);
      blackOpacity.set(0);
      setActive({ kind: req.kind, direction: req.direction });

      const covered = () => {
        'worklet';
        scheduleOnRN(onCovered);
      };

      if (reducedMotion) {
        const veil = req.kind === 'toRoom' ? blackOpacity : whiteOpacity;
        veil.set(withTiming(1, timing(REDUCED_FADE_MS), covered));
      } else if (req.kind === 'toRoom') {
        blackOpacity.set(withTiming(1, timing(BLACK_FADE_MS), covered));
      } else if (req.kind === 'fromRoom') {
        // timing() 은 일반 JS 함수라 UI 스레드 콜백 안에서 부를 수 없다. 설정은 여기서 미리 만든다
        const cloudIn = timing(CLOUD_IN_MS);
        whiteOpacity.set(
          withTiming(WHITE_PEAK, timing(WHITE_FADE_MS), () => {
            'worklet';
            cloudProgress.set(withTiming(0.5, cloudIn, covered));
          }),
        );
      } else {
        cloudProgress.set(withTiming(0.5, timing(CLOUD_IN_MS), covered));
      }
    },
    [reducedMotion, cloudProgress, cloudDirection, cloudVariant, whiteOpacity, blackOpacity, onCovered],
  );

  const consumeWalkIn = useCallback(() => {
    const value = walkInPending.current;
    walkInPending.current = false;
    return value;
  }, []);

  // 연출 중에는 안드로이드 하드웨어 뒤로 가기를 막는다 (덮는 중에 먼저 이동하고, 미뤄 둔 이동이 또 일어나지 않게)
  const isActive = active !== null;
  useEffect(() => {
    if (!isActive) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [isActive]);

  const contextValue = useMemo(() => ({ startTransition, consumeWalkIn }), [startTransition, consumeWalkIn]);

  const whiteStyle = useAnimatedStyle(() => ({ opacity: whiteOpacity.get() }));
  const blackStyle = useAnimatedStyle(() => ({ opacity: blackOpacity.get() }));
  return (
    <TabTransitionContext.Provider value={contextValue}>
      <View className="flex-1">
        {children}
        {/*
          레이어는 항상 그려 둔다: 구름 이미지를 미리 불러 두어 첫 전환에서도 바로 덮이게.
          쉬는 동안은 막이 투명하고 구름은 화면 밖, 터치는 통과. 연출 중에만 터치 차단 (연타 방지)
        */}
        <View pointerEvents={active ? 'auto' : 'none'} className="absolute inset-0">
          <Animated.View pointerEvents="none" className="absolute inset-0 bg-cloud" style={whiteStyle} />
          <CloudSweep progress={cloudProgress} direction={cloudDirection} variant={cloudVariant} />
          <Animated.View pointerEvents="none" className="absolute inset-0 bg-black" style={blackStyle} />
        </View>
      </View>
    </TabTransitionContext.Provider>
  );
}
