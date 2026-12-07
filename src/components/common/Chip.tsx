import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}

/** 고르는 알약 칩: 선택 = 파랑 채움 + 흰 글자 */
export default function Chip({ label, selected, onPress, disabled = false }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        'h-9 items-center justify-center rounded-full border px-4 active:opacity-70',
        selected ? 'border-primary bg-primary' : 'border-divider bg-surface',
      )}
    >
      <Text className={cn('text-14', selected ? 'font-noto-bold text-on-primary' : 'font-noto text-ink')}>{label}</Text>
    </Pressable>
  );
}

/** 칩 여러 개 (한 줄에 넘치면 줄바꿈) */
export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  disabled,
}: {
  options: readonly { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
      {options.map((o) => (
        <Chip key={o.value} label={o.label} selected={value === o.value} onPress={() => onChange(o.value)} disabled={disabled} />
      ))}
    </View>
  );
}

/** 동그라미 체크: 안 함 = 회색 테두리 원, 함 = 채운 원 + 체크 */
export function CheckCircle({ checked, size = 24 }: { checked: boolean; size?: number }) {
  return (
    <View
      style={{ width: size, height: size }}
      className={cn('items-center justify-center rounded-full', checked ? 'bg-primary' : 'border-2 border-unchecked')}
    >
      {checked && <Ionicons name="checkmark" size={size * 0.65} color={colors['on-primary']} />}
    </View>
  );
}
