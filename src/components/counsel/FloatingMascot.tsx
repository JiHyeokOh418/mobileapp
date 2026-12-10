import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Ellipse } from 'react-native-svg';

import CharacterFigure from '@/components/character/CharacterFigure';
import type { LivelyCharacterParams } from '@/components/character/characterProfile';
import { useLivelyExpression } from '@/hooks/useLivelyExpression';
import { colors } from '@/theme';

/** 한 번 떠올랐다 내려오는 데 걸리는 시간의 절반 (왕복 2.4초) */
const FLOAT_HALF_MS = 1200;
/** 떠오르는 높이 */
const FLOAT_DISTANCE = 8;
/** 반짝이 하나가 켜졌다 꺼지는 데 걸리는 시간의 절반 (왕복 1.8초) */
const TWINKLE_HALF_MS = 900;
/** 발밑 그림자 타원 크기 */
const SHADOW_WIDTH = 80;
const SHADOW_HEIGHT = 14;

/** 머리 주변 반짝이 3개: 위치·크기·시작 지연 (캐릭터 상자 기준) */
const SPARKLES = [
  { name: 'sparkles', size: 18, top: 2, left: 8, delay: 0 },
  { name: 'star', size: 12, top: 16, right: 6, delay: 600 },
  { name: 'sparkles', size: 12, top: 44, left: 0, delay: 1100 },
] as const;

interface FloatingMascotProps {
  character: LivelyCharacterParams;
  /** 참여 가능·진행 중이면 반짝이를 더한다 */
  sparkle: boolean;
}

/** 반짝이 하나: 사라졌다 커지며 나타나기를 반복 (동작 줄이기 설정이면 켜진 채로 멈춤) */
function Sparkle({ spec, reduceMotion }: { spec: (typeof SPARKLES)[number]; reduceMotion: boolean }) {
  const t = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) return;
    t.value = withDelay(
      spec.delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: TWINKLE_HALF_MS, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: TWINKLE_HALF_MS, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
      ),
    );
    return () => cancelAnimation(t);
  }, [reduceMotion, spec.delay, t]);

  const style = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ scale: 0.4 + 0.6 * t.value }],
  }));

  const { name, size, delay: _delay, ...position } = spec;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', zIndex: 1 }, position, style]}>
      <Ionicons name={name} size={size} color={colors['badge-point']} />
    </Animated.View>
  );
}

/** 0 → 1 → 0 을 계속 반복하는 값 (동작 줄이기 설정이면 0 에 멈춤) */
function useFloat(reduceMotion: boolean): SharedValue<number> {
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    t.value = withRepeat(withTiming(1, { duration: FLOAT_HALF_MS, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(t);
  }, [reduceMotion, t]);
  return t;
}

/** AI 상담 카드의 마음이: 둥실둥실 떠 있고, 들어갈 수 있는 상담이 있으면 머리 주변이 반짝인다 */
export default function FloatingMascot({ character, sparkle }: FloatingMascotProps) {
  const reduceMotion = useReducedMotion();
  const t = useFloat(reduceMotion);
  const lively = useLivelyExpression(character);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -FLOAT_DISTANCE * t.value }],
  }));
  // 떠오르면 발밑 그림자가 작고 옅어진다
  const shadowStyle = useAnimatedStyle(() => ({
    opacity: 0.9 - 0.3 * t.value,
    transform: [{ scaleX: 1 - 0.15 * t.value }],
  }));

  return (
    <View className="items-center pt-2">
      {/* 발밑 그림자: 납작하고 넓은 연한 타원. 캐릭터 몸 아래쪽과 살짝 겹치도록 뒤에(먼저) 그린다
          (borderRadius 는 양 끝이 둥근 알약 모양이 되므로 SVG 타원으로 그린다) */}
      <Animated.View
        pointerEvents="none"
        style={[{ position: 'absolute', bottom: 0, width: SHADOW_WIDTH, height: SHADOW_HEIGHT }, shadowStyle]}
      >
        <Svg width={SHADOW_WIDTH} height={SHADOW_HEIGHT}>
          <Ellipse
            cx={SHADOW_WIDTH / 2}
            cy={SHADOW_HEIGHT / 2}
            rx={SHADOW_WIDTH / 2}
            ry={SHADOW_HEIGHT / 2}
            fill={colors['counsel-mascot-shadow']}
          />
        </Svg>
      </Animated.View>
      <Animated.View style={[{ marginBottom: 6 }, floatStyle]}>
        {sparkle && SPARKLES.map((spec, i) => <Sparkle key={i} spec={spec} reduceMotion={reduceMotion} />)}
        <Pressable accessibilityRole="button" accessibilityLabel="마음이 캐릭터, 누르면 반응해요" onPress={lively.touch}>
          <CharacterFigure
            level={character.level}
            flowerId={character.flowerId}
            expressionId={lively.expressionId}
            jumping={lively.jumping}
            className="h-[136px] w-[93px]"
            accessibilityLabel="마음이 캐릭터"
          />
        </Pressable>
      </Animated.View>
    </View>
  );
}
