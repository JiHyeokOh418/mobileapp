import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState, type ComponentRef, type RefObject } from 'react';
import { AccessibilityInfo, Modal, View } from 'react-native';
import Animated, {
  Easing,
  Keyframe,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import type { Season, ShopItem } from '@/apis/shop.api';
import HudPill from '@/components/myroom/HudPill';
import UnlockNoticeCard from '@/components/myroom/UnlockNoticeCard';
import { layout } from '@/theme';

/** 계정 레벨업 연출 내용 */
export interface AccountLevelUp {
  from: number;
  to: number;
  /** 이번에 열린 지금 계절 간식 (5·10·15레벨). 없으면 해금 카드 없이 끝난다 */
  unlockedSnack: ShopItem | null;
  season: Season | null;
}

// 타임라인: 어두워짐 → 숫자 바뀜(여러 레벨이면 한 칸씩) → 잠깐 머묾 → 밝아짐 또는 해금 카드
const DIM_IN_MS = 250;
const FIRST_ROLL_DELAY_MS = 300;
const ROLL_MS = 320;
/** 여러 레벨을 한 번에 넘을 때 숫자 사이 간격 */
const ROLL_STEP_MS = 380;
const HOLD_AFTER_ROLL_MS = 1100;
const DIM_OUT_MS = 250;

/** RoomTopOverlay 1행(높이 48) 안에서 알약(높이 30)이 세로 가운데에 오는 만큼 */
const PILL_OFFSET_IN_ROW = (48 - 30) / 2;

/** 숫자가 아래에서 올라오고(새 레벨) 위로 밀려 사라진다(이전 레벨) */
const ROLL_IN = new Keyframe({
  0: { transform: [{ translateY: 16 }], opacity: 0 },
  100: { transform: [{ translateY: 0 }], opacity: 1, easing: Easing.out(Easing.cubic) },
}).duration(ROLL_MS);
const ROLL_OUT = new Keyframe({
  0: { transform: [{ translateY: 0 }], opacity: 1 },
  100: { transform: [{ translateY: -16 }], opacity: 0, easing: Easing.in(Easing.cubic) },
}).duration(ROLL_MS);

interface AccountLevelUpOverlayProps {
  /** null 이면 닫힘 */
  effect: AccountLevelUp | null;
  /** 마이룸 상단 레벨 알약 (같은 자리에 밝은 알약을 겹쳐 그린다) */
  anchorRef: RefObject<ComponentRef<typeof View> | null>;
  onDone: () => void;
  /** 해금 카드의 "상점 가기" */
  onPressShop: () => void;
}

/**
 * 계정 레벨업 연출 (마이룸, 결과 시트보다 먼저). 버튼 없이 잠깐 조작을 막는 짧은 연출.
 * 화면 전체(탭바 포함)를 Modal 로 어둡게 덮고, 상단 레벨 알약 자리에만 같은 알약을 밝게 다시 그려
 * "Lv.4 → Lv.5" 숫자가 바뀌는 것을 보여 준다. 간식이 열리는 레벨이면 이어서 해금 카드를 띄운다.
 */
export default function AccountLevelUpOverlay({ effect, anchorRef, onDone, onPressShop }: AccountLevelUpOverlayProps) {
  return (
    // 연출 중에는 뒤로가기로 닫지 않는다 (2초 남짓이라 끝까지 보게)
    <Modal visible={effect !== null} transparent animationType="none" statusBarTranslucent onRequestClose={() => {}}>
      {effect && <OverlayBody effect={effect} anchorRef={anchorRef} onDone={onDone} onPressShop={onPressShop} />}
    </Modal>
  );
}

function OverlayBody({ effect, anchorRef, onDone, onPressShop }: AccountLevelUpOverlayProps & { effect: AccountLevelUp }) {
  const reduceMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const [anchorX, setAnchorX] = useState<number | null>(null);
  const [shown, setShown] = useState(effect.from);
  const [phase, setPhase] = useState<'level' | 'card'>('level');
  const closing = useRef(false);

  const dim = useSharedValue(0);
  const pillScale = useSharedValue(1);
  const glow = useSharedValue(0);

  // 레벨 알약 위치
  // - 가로: 화면에서 잰 값 (포인트 자릿수에 따라 달라짐)
  // - 세로: Android 에서 measureInWindow 의 y 가 상태바까지 덮는 Modal 좌표와 상태바 높이만큼 어긋나서,
  //   RoomTopOverlay 와 같은 계산(상단 인셋 + 화면 위 여백 + 1행 안 가운데)으로 정한다
  const anchorY = insets.top + layout.screenPaddingTop + PILL_OFFSET_IN_ROW;
  useEffect(() => {
    anchorRef.current?.measureInWindow((x) => setAnchorX(x));
  }, [anchorRef]);

  /** 밝아지며 닫힘 → 끝나면 afterClose (상점 이동 등) */
  const close = useCallback(
    (afterClose?: () => void) => {
      if (closing.current) return;
      closing.current = true;
      const finish = () => {
        onDone();
        afterClose?.();
      };
      dim.set(
        withTiming(0, { duration: DIM_OUT_MS }, (finished) => {
          'worklet';
          if (finished) scheduleOnRN(finish);
        }),
      );
    },
    [dim, onDone],
  );

  useEffect(() => {
    dim.set(withTiming(1, { duration: DIM_IN_MS }));
    const timers: ReturnType<typeof setTimeout>[] = [];
    const levels = Array.from({ length: Math.max(1, effect.to - effect.from) }, (_, i) => effect.from + i + 1);

    levels.forEach((level, i) => {
      timers.push(
        setTimeout(() => {
          setShown(level);
          if (reduceMotion) return;
          pillScale.set(withSequence(withTiming(1.15, { duration: 140 }), withTiming(1, { duration: 220 })));
          glow.set(withSequence(withTiming(1, { duration: 0 }), withTiming(0, { duration: 650, easing: Easing.out(Easing.quad) })));
        }, FIRST_ROLL_DELAY_MS + i * ROLL_STEP_MS),
      );
    });

    const lastRollAt = FIRST_ROLL_DELAY_MS + (levels.length - 1) * ROLL_STEP_MS;
    timers.push(
      setTimeout(() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
        AccessibilityInfo.announceForAccessibility(`계정 레벨 ${effect.to}가 됐어요`);
      }, lastRollAt),
    );
    timers.push(
      setTimeout(() => {
        if (effect.unlockedSnack && effect.season) setPhase('card');
        else close();
      }, lastRollAt + ROLL_MS + HOLD_AFTER_ROLL_MS),
    );
    return () => timers.forEach(clearTimeout);
    // 연출마다 한 번만 (effect 가 바뀌면 Modal 이 닫혔다 열리며 새로 마운트된다)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dimStyle = useAnimatedStyle(() => ({ opacity: dim.value }));
  const pillStyle = useAnimatedStyle(() => ({ opacity: dim.value, transform: [{ scale: pillScale.value }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value * 0.85, transform: [{ scale: 0.5 + (1 - glow.value) * 0.9 }] }));

  return (
    <View className="flex-1">
      <Animated.View pointerEvents="none" className="absolute inset-0 bg-ink/70" style={dimStyle} />

      {/* 밝게 남는 레벨 알약 (원래 알약과 같은 자리·모양) */}
      {anchorX !== null && (
        <Animated.View
          pointerEvents="none"
          className="absolute"
          // 측정한 화면 좌표라 className 으로 줄 수 없음
          style={[{ left: anchorX, top: anchorY }, pillStyle]}
        >
          {/* 숫자가 바뀔 때 알약 뒤에서 퍼지는 노란 빛 (알약 가운데 기준) */}
          <Animated.View className="absolute -left-3 -top-[45px] h-[120px] w-[120px] rounded-full bg-room-burst-edge" style={glowStyle} />
          <HudPill icon="medal" width={78} accessibilityLabel={`계정 레벨 ${shown}`}>
            <View className="h-5 flex-1 overflow-hidden">
              <Animated.Text
                key={shown}
                // 처음 보이는 이전 레벨은 그대로, 바뀌는 숫자만 굴린다
                entering={reduceMotion || shown === effect.from ? undefined : ROLL_IN}
                exiting={reduceMotion ? undefined : ROLL_OUT}
                numberOfLines={1}
                // 원래 알약과 같이 "Lv.10" 처럼 길어지면 글자를 줄인다 (칸이 좁아 그대로 두면 "Lv...." 로 잘린다)
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                className="absolute inset-x-0 text-center font-noto-bold text-14 text-room-ink"
              >
                Lv.{shown}
              </Animated.Text>
            </View>
          </HudPill>
        </Animated.View>
      )}

      {phase === 'card' && effect.unlockedSnack && effect.season && (
        <UnlockNoticeCard
          level={effect.to}
          snack={effect.unlockedSnack}
          season={effect.season}
          still={reduceMotion}
          onConfirm={() => close()}
          onPressShop={() => close(onPressShop)}
        />
      )}
    </View>
  );
}
