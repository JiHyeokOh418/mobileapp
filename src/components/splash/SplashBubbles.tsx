import { useEffect } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import particles from '@/theme/splash-particles.json';

/** 시안 기준 폭 (particles.json 좌표계) */
const DESIGN_WIDTH = 360;
/** 화면 위·아래 바깥 여유. 이 구간에서 사라졌다가 다시 나타난다 */
const EDGE = 24;
/** 화면 위쪽 이 거리 안에서 서서히 사라진다 */
const FADE_DISTANCE = 120;
const SWAY = 6;

interface Particle {
  x: number;
  y: number;
  r: number;
  opacity: number;
}

interface BubbleProps {
  particle: Particle;
  screenWidth: number;
  screenHeight: number;
  animate: boolean;
}

/**
 * 공기방울 1개: 시안 위치에서 출발해 위로 올라가고, 화면 위로 사라지면 아래에서 다시 올라온다.
 * 작은 방울일수록 느리게 (r 3.2 → 약 14초, r 6.3 → 약 9초에 화면 한 바퀴).
 */
function Bubble({ particle, screenWidth, screenHeight, animate }: BubbleProps) {
  const cycle = useSharedValue(0);
  const span = screenHeight + EDGE * 2;
  const durationMs = 19000 - particle.r * 1600;
  // 방울마다 흔들림 위상을 다르게
  const phase = particle.x * 0.05;

  useEffect(() => {
    if (!animate) return;
    cycle.value = withRepeat(withTiming(1, { duration: durationMs, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(cycle);
  }, [animate, cycle, durationMs]);

  const animatedStyle = useAnimatedStyle(() => {
    // 현재 y (EDGE 만큼 화면 밖까지 포함해서 순환)
    const raw = particle.y + EDGE - cycle.value * span;
    const currentY = (((raw % span) + span) % span) - EDGE;
    const fade = Math.min(Math.max(currentY / FADE_DISTANCE, 0), 1);
    return {
      opacity: particle.opacity * fade,
      transform: [
        { translateY: currentY - particle.y },
        { translateX: Math.sin(cycle.value * Math.PI * 4 + phase) * SWAY },
      ],
    };
  });

  const size = particle.r * 2;

  return (
    <View
      className="absolute"
      // 시안 좌표를 화면 폭에 맞춰 환산 (런타임 계산값)
      style={{ left: (particle.x / DESIGN_WIDTH) * screenWidth - particle.r, top: particle.y - particle.r }}
    >
      <Animated.View style={animatedStyle}>
        <View className="rounded-full bg-on-primary" style={{ width: size, height: size }} />
      </Animated.View>
    </View>
  );
}

interface SplashBubblesProps {
  animate: boolean;
}

/** 배경 공기방울 (design/splash/particles.json 16개) */
export default function SplashBubbles({ animate }: SplashBubblesProps) {
  const { width, height } = useWindowDimensions();

  return (
    <>
      {(particles as Particle[]).map((particle, index) => (
        <Bubble key={index} particle={particle} screenWidth={width} screenHeight={height} animate={animate} />
      ))}
    </>
  );
}
