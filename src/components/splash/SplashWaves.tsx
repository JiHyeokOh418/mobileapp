import { useEffect } from 'react';
import { Image, View, type ImageSourcePropType } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { layout } from '@/theme';

const { waveWidth } = layout.splash;

/** 뒤 → 앞 순서. 앞쪽일수록 빠르게 흘러 깊이감을 준다 */
const WAVES: { source: ImageSourcePropType; durationMs: number }[] = [
  { source: require('@/assets/images/splash/wave1.png'), durationMs: 16000 },
  { source: require('@/assets/images/splash/wave2.png'), durationMs: 12000 },
  { source: require('@/assets/images/splash/wave3.png'), durationMs: 9500 },
  { source: require('@/assets/images/splash/wave4.png'), durationMs: 7500 },
];

interface WaveLayerProps {
  source: ImageSourcePropType;
  durationMs: number;
  animate: boolean;
}

/** 같은 물결 이미지 2장을 이어 붙이고 -720 → 0 으로 오른쪽 이동을 반복한다 (이미지 좌우 끝이 이어져 끊김 없음) */
function WaveLayer({ source, durationMs, animate }: WaveLayerProps) {
  const translateX = useSharedValue(-waveWidth);

  useEffect(() => {
    if (!animate) return;
    translateX.value = withRepeat(withTiming(0, { duration: durationMs, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(translateX);
  }, [animate, durationMs, translateX]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] }));

  return (
    <View className="absolute bottom-0 left-0">
      <Animated.View style={animatedStyle}>
        <View className="h-[200px] w-[1440px] flex-row">
          <Image source={source} className="h-[200px] w-[720px]" />
          <Image source={source} className="h-[200px] w-[720px]" />
        </View>
      </Animated.View>
    </View>
  );
}

interface SplashWavesProps {
  /** false 면 멈춘 상태로 표시 (기기의 동작 줄이기 설정) */
  animate: boolean;
}

/** 화면 하단 물결 4겹 */
export default function SplashWaves({ animate }: SplashWavesProps) {
  return (
    <>
      {WAVES.map((wave, index) => (
        <WaveLayer key={index} source={wave.source} durationMs={wave.durationMs} animate={animate} />
      ))}
    </>
  );
}
