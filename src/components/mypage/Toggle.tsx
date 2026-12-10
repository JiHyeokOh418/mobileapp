import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { cn } from '@/lib/utils';

interface ToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
  disabled?: boolean;
}

/** 트랙 53×30, 손잡이 26 (안쪽 여백 2) */
const TRACK_WIDTH = 53;
const THUMB_SIZE = 26;
const THUMB_TRAVEL = TRACK_WIDTH - THUMB_SIZE - 4;
const SLIDE_MS = 180;
/** 손잡이 그림자 (className 으로 줄 수 없어 RN 내장 boxShadow 로 전달) */
const THUMB_SHADOW = '0px 1px 3px rgba(0, 0, 0, 0.25)';

/**
 * 마이페이지 공통 토글 (켜짐 primary / 꺼짐 회색).
 * 기본 Switch 는 iOS 26 부터 모양·크기가 바뀌어 RN 이 잡는 자리와 어긋나(두 겹으로 보이고 위로 붙음)
 * 직접 그린다. 어느 기기에서든 크기·모양이 같아서 줄 안에서 항상 세로 가운데에 온다
 */
export default function Toggle({ value, onValueChange, accessibilityLabel, disabled = false }: ToggleProps) {
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(value ? 1 : 0, { duration: SLIDE_MS, easing: Easing.out(Easing.quad) });
  }, [value, progress]);

  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: progress.value * THUMB_TRAVEL }] }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      hitSlop={8}
      className={cn(
        'h-[30px] w-[53px] justify-center rounded-full px-0.5',
        value ? 'bg-primary' : 'bg-toggle-off',
        disabled && 'opacity-50',
      )}
    >
      <Animated.View className="h-[26px] w-[26px] rounded-full bg-surface" style={[{ boxShadow: THUMB_SHADOW }, thumbStyle]} />
    </Pressable>
  );
}
