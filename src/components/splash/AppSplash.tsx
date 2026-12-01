import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Image, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import SplashBubbles from '@/components/splash/SplashBubbles';
import SplashWaves from '@/components/splash/SplashWaves';
import { colors, layout } from '@/theme';

const { logoTopRatio, minDurationMs, fadeOutMs } = layout.splash;

const LOGO_SOURCE = require('@/assets/images/splash/logo.png');

/** 배경 그라데이션: className 으로 줄 수 없어 RN 내장 backgroundImage(linear-gradient) 로 전달 */
const BACKGROUND_GRADIENT = `linear-gradient(180deg, ${colors['splash-top']} 0%, ${colors['splash-bottom']} 75%)`;

export type BootTask = () => Promise<unknown>;

interface AppSplashProps {
  /** 스플래시 동안 실행할 초기화 작업. 진행 바는 완료한 작업 비율만큼 차오른다 */
  tasks: readonly BootTask[];
  /** 작업이 끝나고 최소 표시 시간이 지나 페이드 아웃까지 끝나면 호출 */
  onFinish: () => void;
}

/**
 * 앱 최초 로딩 스플래시 (네이티브 스플래시가 숨겨진 직후 화면 위에 덮어 표시).
 * 진행 바 = min(작업 진행률, 시간 진행률) → 작업이 빨리 끝나도 최소 표시 시간 동안 자연스럽게 차오른다.
 */
export default function AppSplash({ tasks, onFinish }: AppSplashProps) {
  const { height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();

  const taskProgress = useSharedValue(tasks.length === 0 ? 1 : 0);
  const timeProgress = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    let cancelled = false;
    timeProgress.value = withTiming(1, { duration: minDurationMs, easing: Easing.out(Easing.quad) });

    const run = async () => {
      const minWait = new Promise((resolve) => setTimeout(resolve, minDurationMs));
      for (let i = 0; i < tasks.length; i += 1) {
        try {
          await tasks[i]();
        } catch (error) {
          // 초기화 작업 하나가 실패해도 앱 진입은 막지 않는다. 실패 처리(재시도·로그인 이동 등)는 작업 쪽에서 담당
          console.warn('[AppSplash] boot task failed', error);
        }
        if (cancelled) return;
        taskProgress.value = withTiming((i + 1) / tasks.length, { duration: 250 });
      }
      await minWait;
      if (cancelled) return;
      opacity.value = withTiming(0, { duration: fadeOutMs }, (finished) => {
        if (finished) scheduleOnRN(onFinish);
      });
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [tasks, onFinish, taskProgress, timeProgress, opacity]);

  const fadeStyle = useAnimatedStyle(() => ({ flex: 1, opacity: opacity.value }));
  const barStyle = useAnimatedStyle(() => ({
    width: `${Math.min(taskProgress.value, timeProgress.value) * 100}%`,
  }));

  return (
    <View className="absolute inset-0" accessibilityLabel="마인드브릿지 로딩 중" accessible>
      <StatusBar style="light" />
      <Animated.View style={fadeStyle}>
        <View className="flex-1 overflow-hidden" style={{ backgroundImage: BACKGROUND_GRADIENT }}>
          <SplashBubbles animate={!reduceMotion} />
          <SplashWaves animate={!reduceMotion} />

          {/* 로고 위치는 화면 높이 비율로 계산 (런타임 값) */}
          <View className="absolute inset-x-0 items-center" style={{ top: height * logoTopRatio }}>
            <Image source={LOGO_SOURCE} className="h-[59px] w-[232px]" resizeMode="contain" />
            <Text className="mt-6 font-noto-bold text-15 text-on-primary">마음과 마음 사이, 작은 다리를 놓아요</Text>

            <View className="mt-[60px] h-1 w-[120px] flex-row overflow-hidden rounded-full bg-splash-track">
              <Animated.View style={barStyle}>
                <View className="h-full w-full rounded-full bg-progress-fill" />
              </Animated.View>
            </View>
            <Text className="mt-2.5 font-noto text-12 text-on-primary/85">마음이가 기지개 켜는 중…</Text>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}
