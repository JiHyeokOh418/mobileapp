import { Ionicons } from '@expo/vector-icons';
import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { formatDate, formatMeridiemTime } from '@/lib/time';
import { colors } from '@/theme';

interface DateTimeFieldProps {
  label: string;
  /** 라벨 옆 회색 글자 (예: "(선택)") */
  labelHint?: string;
  mode: 'date' | 'time';
  value: Date | null;
  onChange: (value: Date) => void;
  /** 값이 없을 때 보여 줄 글자 */
  placeholder?: string;
  /** 칸 아래 빨간 안내 */
  error?: string | null;
  minimumDate?: Date;
  maximumDate?: Date;
  /** 오른쪽 "지우기" (선택 항목용) */
  onClear?: () => void;
}

/**
 * 날짜·시각 입력칸. @expo/ui datetime-picker 사용 (Android Expo Go 동작 확인).
 * Android 는 누르면 다이얼로그, iOS 는 칸 아래에 picker 를 펼친다.
 */
export default function DateTimeField({
  label,
  labelHint,
  mode,
  value,
  onChange,
  placeholder = '선택 안 함',
  error,
  minimumDate,
  maximumDate,
  onClear,
}: DateTimeFieldProps) {
  const [open, setOpen] = useState(false);
  const text = value ? (mode === 'date' ? formatDate(value) : formatMeridiemTime(value)) : placeholder;

  return (
    <View>
      <Text className="mb-2 font-noto-medium text-14 text-ink">
        {label}
        {labelHint ? <Text className="font-noto text-12 text-ink-muted"> {labelHint}</Text> : null}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${text}`}
        accessibilityHint="눌러서 바꿀 수 있어요"
        onPress={() => setOpen((v) => !v)}
        className={cn(
          'h-[48px] flex-row items-center rounded-card border bg-surface px-4 active:opacity-70',
          error ? 'border-danger' : 'border-divider',
        )}
      >
        <Text className={cn('flex-1 font-noto text-15', value ? 'text-ink' : 'text-ink-faint')}>{text}</Text>
        {value && onClear ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`${label} 지우기`} onPress={onClear} hitSlop={8} className="mr-3">
            <Ionicons name="close-circle" size={18} color={colors['ink-faint']} />
          </Pressable>
        ) : null}
        <Ionicons name={mode === 'date' ? 'calendar-outline' : 'time-outline'} size={20} color={colors.primary} />
      </Pressable>
      {error ? <Text className="mt-1.5 font-noto text-12 text-danger">{error}</Text> : null}

      {open && (
        <DateTimePicker
          value={value ?? new Date()}
          mode={mode}
          display={Platform.OS === 'ios' ? (mode === 'date' ? 'inline' : 'spinner') : 'default'}
          locale="ko_KR"
          accentColor={colors.primary}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onValueChange={(_e, date) => {
            onChange(date);
            if (Platform.OS === 'android') setOpen(false);
          }}
          onDismiss={() => setOpen(false)}
        />
      )}
    </View>
  );
}
