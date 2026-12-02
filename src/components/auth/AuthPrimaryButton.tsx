import { Pressable, Text } from 'react-native';

import { cn } from '@/lib/utils';

interface AuthPrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

/** 화면 하단 파란 CTA 버튼 (높이 52) */
export default function AuthPrimaryButton({ label, onPress, disabled = false }: AuthPrimaryButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn('h-[52px] items-center justify-center rounded-card bg-primary active:opacity-85', disabled && 'opacity-40')}
    >
      <Text className="font-noto-bold text-17 text-on-primary">{label}</Text>
    </Pressable>
  );
}
