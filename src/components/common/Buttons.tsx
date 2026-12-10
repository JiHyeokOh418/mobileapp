import { ActivityIndicator, Pressable, Text } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

/** 주 버튼: 높이 52, 모서리 16, 파랑 */
export function PrimaryButton({ label, onPress, disabled = false, loading = false, className }: ButtonProps) {
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off, busy: loading }}
      disabled={off}
      onPress={onPress}
      className={cn('h-[52px] items-center justify-center rounded-card bg-primary active:opacity-85', off && 'opacity-40', className)}
    >
      {loading ? (
        <ActivityIndicator color={colors['on-primary']} />
      ) : (
        <Text className="font-noto-bold text-16 text-on-primary">{label}</Text>
      )}
    </Pressable>
  );
}

/** 보조 버튼: 흰 바탕 + 테두리 + 검정 글자 */
export function SecondaryButton({ label, onPress, disabled = false, loading = false, className }: ButtonProps) {
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off, busy: loading }}
      disabled={off}
      onPress={onPress}
      className={cn(
        'h-[52px] items-center justify-center rounded-card border border-divider bg-surface px-5 active:opacity-70',
        off && 'opacity-40',
        className,
      )}
    >
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <Text className="font-noto-bold text-16 text-ink">{label}</Text>
      )}
    </Pressable>
  );
}

/** 회색 글자 버튼 (예: "기록 지우기", "다음에 할게요") */
export function TextButton({ label, onPress, disabled = false, className }: Omit<ButtonProps, 'loading'>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      className={cn('items-center py-2 active:opacity-60', disabled && 'opacity-40', className)}
    >
      <Text className="font-noto text-14 text-ink-muted">{label}</Text>
    </Pressable>
  );
}
