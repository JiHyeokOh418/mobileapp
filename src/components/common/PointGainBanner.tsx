import * as Haptics from 'expo-haptics';
import { Image as AnimatedImage } from 'expo-image';
import { cssInterop } from 'nativewind';
import { useCallback, useEffect } from 'react';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { getPointJumpSource } from '@/components/character/characterAnim';
import CharacterFigure from '@/components/character/CharacterFigure';
import { DEFAULT_CHARACTER_LAYERS } from '@/components/character/characterProfile';
import { BURST_STYLE, CREAM_CARD_SHADOW, TILE_STYLE, WOOD_STYLE } from '@/components/myroom/woodStyles';
import { useCharacter } from '@/hooks/useCharacter';
import usePointGainStore, { type PointGain } from '@/stores/usePointGainStore';

// expo-image 는 NativeWind 기본 지원 대상이 아니라 className → style 연결을 등록한다
cssInterop(AnimatedImage, { className: 'style' });

/** 상태바 아래 여백 */
const TOP_GAP = 8;
/** 화면 밖에서 시작할 때 배너 높이 + 여유 (마음이가 위로 튀어나온 만큼 포함) */
const HIDDEN_OFFSET = 140;
/** 내려온 뒤 머무는 시간 (점프 2.2초가 끝날 때까지). 보너스는 조금 더 */
const HOLD_MS = 2400;
const BONUS_HOLD_MS = 3000;
const HIDE_MS = 300;
/**
 * 내려올 때 스프링. 감쇠비 ≈ 0.88 (= damping / (2·√stiffness))로 거의 바로 멈추고
 * 끝에서 1px 남짓만 살짝 흔들린다. 더 줄이려면 damping 을 올린다 (28 이상이면 흔들림 없음)
 */
const DROP_SPRING = { damping: 25, stiffness: 200 } as const;

/** 배너 문구 */
function getCopy(gain: PointGain) {
  const names = gain.missions.map((m) => m.name).join(' · ');
  const missionPoint = gain.total - (gain.bonusPoint ?? 0);
  if (gain.bonusPoint !== null) {
    return {
      title: '오늘 목표 모두 달성!',
      caption: names,
      pills: [missionPoint > 0 ? `+${missionPoint}P` : null, `보너스 +${gain.bonusPoint}P`].filter((p): p is string => p !== null),
    };
  }
  return {
    title: gain.missions.length > 1 ? `일일목표 ${gain.missions.length}개 달성!` : '일일목표 달성!',
    caption: names,
    pills: [`+${gain.total}P`],
  };
}

/**
 * 포인트 획득 배너 (루트 레이아웃에 하나). 일일목표를 달성하면 마이룸 나무판 모양 배너가 위에서 내려와
 * 왼쪽에 점프하는 마음이, 오른쪽에 "일일목표 달성! / +30P 포인트 획득"을 보여 준 뒤 다시 올라간다.
 * 대기열(usePointGainStore)에서 하나씩 꺼내 보여 주고, hold 중(Modal 이 떠 있는 동안)에는 기다린다.
 */
export default function PointGainBanner() {
  const current = usePointGainStore((s) => (s.holdCount === 0 ? (s.queue[0] ?? null) : null));
  const shift = usePointGainStore((s) => s.shift);
  if (!current) return null;
  return <BannerBody key={current.id} gain={current} onDone={shift} />;
}

function BannerBody({ gain, onDone }: { gain: PointGain; onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const { title, caption, pills } = getCopy(gain);
  const isBonus = gain.bonusPoint !== null;

  // 0 = 내려온 자리, -HIDDEN_OFFSET - 상단 인셋 = 화면 밖
  const hiddenY = -(HIDDEN_OFFSET + insets.top);
  const translateY = useSharedValue(reduceMotion ? 0 : hiddenY);
  const opacity = useSharedValue(reduceMotion ? 0 : 1);
  const burstScale = useSharedValue(1);

  const hide = useCallback(() => {
    const finish = (finished?: boolean) => {
      'worklet';
      if (finished) scheduleOnRN(onDone);
    };
    if (reduceMotion) opacity.set(withTiming(0, { duration: HIDE_MS }, finish));
    else translateY.set(withTiming(hiddenY, { duration: HIDE_MS, easing: Easing.in(Easing.cubic) }, finish));
  }, [hiddenY, onDone, opacity, reduceMotion, translateY]);

  useEffect(() => {
    if (reduceMotion) {
      opacity.set(withTiming(1, { duration: 250 }));
    } else {
      translateY.set(withSpring(0, DROP_SPRING));
      // 보너스는 액자를 두 번 통통
      if (isBonus) {
        burstScale.set(withDelay(
          400,
          withRepeat(withSequence(withTiming(1.12, { duration: 160 }), withTiming(1, { duration: 160 })), 2),
        ));
      }
    }
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    AccessibilityInfo.announceForAccessibility(`${title}, ${gain.total}포인트를 받았어요`);
    const toHide = setTimeout(hide, isBonus ? BONUS_HOLD_MS : HOLD_MS);
    return () => clearTimeout(toHide);
    // 배너마다 한 번만 (다음 배너는 key 가 바뀌어 새로 마운트된다)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** 탭하면 바로 올라간다 */
  const dismiss = () => {
    cancelAnimation(translateY);
    cancelAnimation(opacity);
    hide();
  };

  const bannerStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }], opacity: opacity.value }));
  const burstStyle = useAnimatedStyle(() => ({ transform: [{ scale: burstScale.value }] }));

  return (
    <Animated.View pointerEvents="box-none" className="absolute inset-x-0 px-4" style={[{ top: insets.top + TOP_GAP }, bannerStyle]}>
      <Pressable
        accessibilityRole="alert"
        accessibilityLabel={`${title}. ${caption}. ${gain.total}포인트 획득`}
        accessibilityHint="누르면 닫혀요"
        onPress={dismiss}
        className="rounded-[22px] border-[3px] border-room-wood-line p-2"
        style={WOOD_STYLE.banner}
      >
        <View className="flex-row items-center rounded-[15px] bg-room-drawer py-3 pl-3 pr-4" style={{ boxShadow: CREAM_CARD_SHADOW }}>
          {/* 노란 액자 + 위로 튀어나오는 마음이 */}
          <Animated.View className="h-16 w-16 rounded-full border-[3px] border-room-tile-line" style={[BURST_STYLE, burstStyle]}>
            <JumpingMascot still={reduceMotion} />
          </Animated.View>

          <View className="ml-3 flex-1">
            <Text numberOfLines={1} className="font-noto-bold text-17 text-room-ink">
              {title}
            </Text>
            {caption !== '' && (
              <Text numberOfLines={1} className="mt-0.5 font-noto-medium text-12 text-room-ink-sub">
                {caption}
              </Text>
            )}
            <View className="mt-1.5 flex-row flex-wrap items-center gap-1.5">
              {pills.map((pill, i) => (
                <Animated.View
                  key={pill}
                  entering={reduceMotion ? undefined : ZoomIn.delay(350 + i * 150).springify()}
                  className="rounded-full border-[1.5px] border-room-tile-line px-2.5"
                  style={TILE_STYLE.highlightPill}
                >
                  <Text className="font-noto-bold text-13 text-room-ink">{pill}</Text>
                </Animated.View>
              ))}
              <Text className="font-noto-bold text-13 text-room-ink-sub">포인트 획득</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

/**
 * 액자 안의 마음이. 지금 단계의 점프 애니메이션(1회 재생)이 있으면 그것을,
 * 없으면(3·4단계 벚꽃 외) 정적 캐릭터를 통통 튀게 한다. 동작 줄이기면 정적 캐릭터 그대로.
 */
function JumpingMascot({ still }: { still: boolean }) {
  const character = useCharacter().data;
  const layers = character ?? DEFAULT_CHARACTER_LAYERS;
  const source = still ? null : getPointJumpSource(layers.level, layers.flowerId);

  const hopY = useSharedValue(0);
  useEffect(() => {
    if (still || source !== null) return;
    hopY.set(withDelay(
      350,
      withRepeat(
        withSequence(
          withTiming(-10, { duration: 180, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 180, easing: Easing.in(Easing.quad) }),
        ),
        3,
      ),
    ));
  }, [hopY, source, still]);
  const hopStyle = useAnimatedStyle(() => ({ transform: [{ translateY: hopY.value }] }));

  if (source !== null) {
    // 352×534 비율. 몸통이 액자 아래쪽에 오게 바닥에 맞추고, 위쪽은 액자 밖으로 튀어나온다
    return <AnimatedImage source={source} autoplay contentFit="contain" className="absolute bottom-0.5 left-px h-[85px] w-[56px]" />;
  }
  return (
    <Animated.View className="absolute bottom-1 left-1" style={hopStyle}>
      <CharacterFigure
        level={layers.level}
        expressionId={layers.expressionId}
        flowerId={layers.flowerId}
        className="h-[74px] w-[50px]"
        accessibilityLabel="마음이"
      />
    </Animated.View>
  );
}
