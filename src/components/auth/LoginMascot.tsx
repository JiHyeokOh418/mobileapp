import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Ellipse, Path } from 'react-native-svg';

import CharacterFigure from '@/components/character/CharacterFigure';
import { colors } from '@/theme';

/** 한 번 떠올랐다 내려오는 데 걸리는 시간 (AI 상담 카드 FloatingMascot 과 같은 2.4초) */
const LOOP_MS = 2400;
/** 마음이가 떠오르는 높이 */
const FLOAT_DISTANCE = 8;
/** 하트가 떠오르는 높이 */
const HEART_DRIFT = 5;
/** 발밑 그림자 타원 크기 */
const SHADOW_WIDTH = 84;
const SHADOW_HEIGHT = 14;

/** 로그인 화면 마음이: 새싹(1레벨) + 웃는 눈(표정 id 2) */
const LOGIN_CHARACTER = { level: 1, expressionId: 2 } as const;

interface Deco {
  kind: 'sparkle' | 'heart';
  /** 마음이 상자(102×150) 왼쪽 위 기준 위치 */
  left: number;
  top: number;
  size: number;
  /** 박자 어긋남 (0~1): 서로 다른 때에 반짝이도록 */
  phase: number;
  /** 연한 하트 */
  soft?: boolean;
}

/** 마음이를 둥글게 감싸는 반짝이 4개 + 하트 3개 */
const DECOS: Deco[] = [
  { kind: 'sparkle', left: -66, top: 18, size: 22, phase: 0 },
  { kind: 'sparkle', left: -32, top: -18, size: 13, phase: 0.35 },
  { kind: 'sparkle', left: 140, top: -4, size: 16, phase: 0.6 },
  { kind: 'sparkle', left: 162, top: 114, size: 12, phase: 0.15 },
  { kind: 'heart', left: 146, top: 52, size: 21, phase: 0 },
  { kind: 'heart', left: 118, top: -24, size: 13, phase: 0.5 },
  { kind: 'heart', left: -48, top: 88, size: 14, phase: 0.25, soft: true },
];

/** 0 → 1 → 0 부드러운 물결. phase 만큼 박자를 늦춘다 */
function wave(t: number, phase: number) {
  'worklet';
  const p = (t + phase) % 1;
  return (1 - Math.cos(2 * Math.PI * p)) / 2;
}

/** 0 → 1 을 계속 반복하는 시계 (동작 줄이기 설정이면 0 에 멈춤) */
function useLoopClock(reduceMotion: boolean): SharedValue<number> {
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    t.value = withRepeat(withTiming(1, { duration: LOOP_MS, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(t);
  }, [reduceMotion, t]);
  return t;
}

/** 네 갈래 반짝이 (✦) */
function SparkleShape({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z" fill={colors['dot-off']} />
    </Svg>
  );
}

/** 장식 하나: 반짝이는 커졌다 작아지며 반짝이고, 하트는 살짝 떠다닌다 */
function DecoItem({ deco, clock }: { deco: Deco; clock: SharedValue<number> }) {
  const { kind, left, top, size, phase, soft } = deco;
  const style = useAnimatedStyle(() => {
    const w = wave(clock.value, phase);
    return kind === 'sparkle'
      ? { opacity: 0.35 + 0.65 * w, transform: [{ scale: 0.6 + 0.4 * w }] }
      : { opacity: 0.7 + 0.3 * w, transform: [{ translateY: -HEART_DRIFT * w }] };
  });

  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left, top }, style]}>
      {kind === 'sparkle' ? (
        <SparkleShape size={size} />
      ) : (
        // 연한 하트는 같은 초록에 투명도 50%(80)를 붙인다
        <Ionicons name="heart" size={size} color={soft ? `${colors.done}80` : colors.done} />
      )}
    </Animated.View>
  );
}

/** 로그인 화면 마음이: 원판 위에서 둥실둥실 떠 있고, 주변 반짝이·하트가 번갈아 반짝인다 */
export default function LoginMascot() {
  const reduceMotion = useReducedMotion();
  const clock = useLoopClock(reduceMotion);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -FLOAT_DISTANCE * wave(clock.value, 0) }],
  }));
  // 떠오르면 발밑 그림자가 작고 옅어진다
  const shadowStyle = useAnimatedStyle(() => {
    const v = wave(clock.value, 0);
    return { opacity: 0.9 - 0.35 * v, transform: [{ scaleX: 1 - 0.18 * v }] };
  });

  return (
    <View className="h-[150px] w-[102px] items-center">
      {/* 발밑 원판: 마음이 뒤에 깔리도록 먼저 렌더링 */}
      <View className="absolute -bottom-5 h-10 w-[210px] rounded-full border-b-2 border-dot-off bg-mascot-floor/60" />
      {/* 발밑 그림자 (borderRadius 는 알약 모양이 되므로 SVG 타원) */}
      <Animated.View
        pointerEvents="none"
        style={[{ position: 'absolute', bottom: -4, width: SHADOW_WIDTH, height: SHADOW_HEIGHT }, shadowStyle]}
      >
        <Svg width={SHADOW_WIDTH} height={SHADOW_HEIGHT}>
          <Ellipse
            cx={SHADOW_WIDTH / 2}
            cy={SHADOW_HEIGHT / 2}
            rx={SHADOW_WIDTH / 2}
            ry={SHADOW_HEIGHT / 2}
            fill={colors['dot-off']}
          />
        </Svg>
      </Animated.View>

      <Animated.View style={floatStyle}>
        {/* 높이 150 = 캐릭터 원본(480 캔버스)이 3배 화면에서 1:1 로 보이는 크기 → 가장 선명 */}
        <CharacterFigure {...LOGIN_CHARACTER} className="h-[150px] w-[102px]" accessibilityLabel="마음이 캐릭터" />
      </Animated.View>

      {/* 장식은 화면 읽기에서 뺀다 */}
      <View
        pointerEvents="none"
        className="absolute inset-0"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {DECOS.map((deco) => (
          <DecoItem key={`${deco.kind}-${deco.left}-${deco.top}`} deco={deco} clock={clock} />
        ))}
      </View>
    </View>
  );
}
