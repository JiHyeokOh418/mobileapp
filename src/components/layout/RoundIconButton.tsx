import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';

import { colors } from '@/theme';

interface RoundIconButtonProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  accessibilityLabel: string;
  onPress?: () => void;
}

/** 44×44 흰색 원형 버튼 + 남색 아이콘 22 (화면 상단 보조 버튼. 뒤로가기는 BackButton 과 같은 모양·색) */
export default function RoundIconButton({ icon, accessibilityLabel, onPress }: RoundIconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
    >
      <Ionicons name={icon} size={22} color={colors['home-sky-ink']} />
    </Pressable>
  );
}
