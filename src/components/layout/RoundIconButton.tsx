import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';

import { colors } from '@/theme';

interface RoundIconButtonProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  accessibilityLabel: string;
  onPress?: () => void;
}

/** 44×44 흰색 원형 버튼 + 파란 아이콘 (뒤로가기 등 화면 상단 공통 버튼) */
export default function RoundIconButton({ icon, accessibilityLabel, onPress }: RoundIconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full bg-surface active:opacity-70 ios:shadow-card android:elevation-card"
    >
      <Ionicons name={icon} size={24} color={colors.primary} />
    </Pressable>
  );
}
