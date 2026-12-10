import { useEffect, type ReactNode } from 'react';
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

import type { CharacterLayerParams } from '@/components/character/characterAssets';
import CharacterFigure from '@/components/character/CharacterFigure';
import Emoji from '@/components/common/Emoji';
import type { Weather, WeatherId } from '@/constants/mypage';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

/** 구름이 오가고 빛이 커졌다 작아지는 한 바퀴 시간 */
const LOOP_MS = 2400;
/** 해가 한 바퀴 도는 시간 (화창할수록 빠르게). 해가 없는 날씨는 돌지 않는다 */
const SPIN_MS: Record<WeatherId, number | null> = {
  rain: null,
  cloudy: null,
  partly: 30000,
  clear: 24000,
  sunny: 12000,
};

/** 날씨 그림이 놓이는 자리 (카드 가운데 300×196). 아래 좌표는 모두 이 자리 왼쪽 위 기준 */
const SCENE_WIDTH = 300;
const SCENE_HEIGHT = 196;
/** 마음이: 높이 120 (CharacterFigure 비율 0.68 → 너비 82) */
const MASCOT = { left: 109, top: 58, width: 82, height: 120 };
/** 발밑 그림자 타원 */
const FLOOR = { left: 100, top: 170, width: 100, height: 14 };

/** 빗방울 9개: 구름 아래(가로 112~192)에서 서로 다른 때에 떨어진다 */
const RAIN_DROPS = Array.from({ length: 9 }, (_, k) => ({ left: 112 + ((k * 37) % 80), phase: k / 9 }));
const RAIN_TOP = 58;
const RAIN_FALL = 110;

/** 화창한 날 마음이 주변 반짝이 */
const SPARKLES = [
  { left: 60, top: 60, size: 18, phase: 0 },
  { left: 214, top: 120, size: 14, phase: 0.4 },
  { left: 70, top: 140, size: 12, phase: 0.7 },
  { left: 44, top: 100, size: 10, phase: 0.2 },
];

/** 카드 배경: 위는 날씨 하늘색, 아래로 갈수록 흰색 (className 으로 줄 수 없어 RN 내장 backgroundImage 로 전달) */
const skyGradient = (id: WeatherId) =>
  `linear-gradient(180deg, ${colors[`weather-sky-${id}`]} 0%, ${colors.surface} 75%)`;
const GLOW_GRADIENT = `radial-gradient(circle, ${colors['weather-glow']} 0%, ${colors['weather-glow-fade']} 70%)`;

/** 0 → 1 → 0 부드러운 물결. phase 만큼 박자를 늦춘다 */
function wave(t: number, phase = 0) {
  'worklet';
  const p = (t + phase) % 1;
  return (1 - Math.cos(2 * Math.PI * p)) / 2;
}

/** 0 → 1 을 계속 반복하는 시계. durationMs 가 없거나 동작 줄이기 설정이면 0 에 멈춘다 */
function useLoop(durationMs: number | null, reduceMotion: boolean): SharedValue<number> {
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion || !durationMs) return;
    t.value = withRepeat(withTiming(1, { duration: durationMs, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(t);
  }, [durationMs, reduceMotion, t]);
  return t;
}

interface Spot {
  left: number;
  top: number;
}

/** 구름: sway = 좌우로 오가기, pass = 한쪽으로 살짝 지나갔다 돌아오기 */
function Cloud({ clock, size, left, top, distance, move }: Spot & {
  clock: SharedValue<number>;
  size: number;
  distance: number;
  move: 'sway' | 'pass';
}) {
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: move === 'sway' ? distance * Math.sin(2 * Math.PI * clock.value) : distance * wave(clock.value) },
    ],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', left, top }, style]}>
      <Emoji name="cloud" size={size} />
    </Animated.View>
  );
}

/** 천천히 도는 해 */
function Sun({ spin, size, left, top }: Spot & { spin: SharedValue<number>; size: number }) {
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 360}deg` }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left, top }, style]}>
      <Emoji name="sun" size={size} />
    </Animated.View>
  );
}

/** 해 뒤의 은은한 빛: 커졌다 작아진다 */
function Glow({ clock, size, left, top }: Spot & { clock: SharedValue<number>; size: number }) {
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 0.9 + 0.2 * wave(clock.value) }] }));
  return (
    <Animated.View
      style={[
        { position: 'absolute', left, top, width: size, height: size, borderRadius: size / 2, backgroundImage: GLOW_GRADIENT },
        style,
      ]}
    />
  );
}

/** 빗방울 하나: 위에서 아래로 떨어지고 끝에서 흐려진다 (한 바퀴에 두 번) */
function RainDrop({ clock, left, phase }: { clock: SharedValue<number>; left: number; phase: number }) {
  const style = useAnimatedStyle(() => {
    const p = (clock.value * 2 + phase) % 1;
    return { opacity: p < 0.85 ? 0.85 : (1 - p) * 5, transform: [{ translateY: p * RAIN_FALL }] };
  });
  return (
    <Animated.View
      style={[
        { position: 'absolute', left, top: RAIN_TOP, width: 3, height: 12, borderRadius: 2, backgroundColor: colors['weather-drop'] },
        style,
      ]}
    />
  );
}

/** 네 갈래 반짝이 (✦): 커졌다 작아지며 반짝인다 */
function Sparkle({ clock, size, left, top, phase }: Spot & { clock: SharedValue<number>; size: number; phase: number }) {
  const style = useAnimatedStyle(() => {
    const v = wave(clock.value * 2, phase);
    return { opacity: 0.3 + 0.7 * v, transform: [{ scale: 0.6 + 0.5 * v }] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left, top }, style]}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z" fill={colors['weather-sparkle']} />
      </Svg>
    </Animated.View>
  );
}

/** 날씨별 연출 (마음이 뒤에 깔린다) */
function WeatherEffects({ id, clock, spin }: { id: WeatherId; clock: SharedValue<number>; spin: SharedValue<number> }) {
  switch (id) {
    case 'rain':
      return (
        <>
          {RAIN_DROPS.map((drop) => (
            <RainDrop key={drop.left} clock={clock} left={drop.left} phase={drop.phase} />
          ))}
          <Cloud clock={clock} size={108} left={96} top={0} distance={4} move="sway" />
        </>
      );
    case 'cloudy':
      return (
        <>
          <Cloud clock={clock} size={84} left={28} top={14} distance={10} move="sway" />
          <Cloud clock={clock} size={66} left={188} top={36} distance={-8} move="sway" />
        </>
      );
    case 'partly':
      return (
        <>
          <Sun spin={spin} size={66} left={192} top={10} />
          <Cloud clock={clock} size={70} left={176} top={36} distance={-14} move="pass" />
        </>
      );
    case 'clear':
      return (
        <>
          <Glow clock={clock} size={100} left={180} top={-4} />
          <Sun spin={spin} size={64} left={198} top={14} />
        </>
      );
    case 'sunny':
      return (
        <>
          <Glow clock={clock} size={130} left={166} top={-18} />
          <Sun spin={spin} size={82} left={190} top={6} />
          {SPARKLES.map((s) => (
            <Sparkle key={`${s.left}-${s.top}`} clock={clock} {...s} />
          ))}
        </>
      );
    default:
      return null;
  }
}

interface WeatherMoodCardProps {
  weather: Weather;
  /** 그날 날씨 표정을 넣은 캐릭터 (단계·꽃은 지금 내 캐릭터) */
  character: CharacterLayerParams;
  className?: string;
  /** 날씨 이름·감정 태그·기록 시간 */
  children: ReactNode;
}

/**
 * 마음 기록 상세 위 카드: 날씨 하늘색 배경 + 날씨 연출 + 그 날씨 표정의 마음이.
 * 마음이는 CharacterFigure 의 움직이는 그림(idle)을 그대로 쓰고, 날씨만 코드로 움직인다.
 * 동작 줄이기 설정이면 모두 멈춘 그림으로 보여 준다
 */
export default function WeatherMoodCard({ weather, character, className, children }: WeatherMoodCardProps) {
  const reduceMotion = useReducedMotion();
  const clock = useLoop(LOOP_MS, reduceMotion);
  const spin = useLoop(SPIN_MS[weather.id], reduceMotion);

  return (
    <View
      className={cn('items-center overflow-hidden rounded-card-lg pb-6', className)}
      style={{ backgroundImage: skyGradient(weather.id) }}
    >
      <View style={{ width: SCENE_WIDTH, height: SCENE_HEIGHT }}>
        {/* 날씨 연출은 장식이라 화면 읽기에서 뺀다 */}
        <View
          pointerEvents="none"
          className="absolute inset-0"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Svg width={FLOOR.width} height={FLOOR.height} style={{ position: 'absolute', left: FLOOR.left, top: FLOOR.top }}>
            <Ellipse
              cx={FLOOR.width / 2}
              cy={FLOOR.height / 2}
              rx={FLOOR.width / 2}
              ry={FLOOR.height / 2}
              fill={colors['weather-floor']}
            />
          </Svg>
          <WeatherEffects id={weather.id} clock={clock} spin={spin} />
        </View>
        <View style={{ position: 'absolute', left: MASCOT.left, top: MASCOT.top }}>
          <CharacterFigure
            {...character}
            className="h-[120px] w-[82px]"
            accessibilityLabel={`${weather.label} 날의 마음이`}
          />
        </View>
      </View>
      {children}
    </View>
  );
}
