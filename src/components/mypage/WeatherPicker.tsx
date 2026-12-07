import { Image, Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { weathers, type WeatherId } from '@/constants/mypage';

interface WeatherPickerProps {
  value: WeatherId | null;
  onChange: (id: WeatherId) => void;
}

/** 마음 날씨 5단계 선택 (05·06 카드, 07 시트) */
export default function WeatherPicker({ value, onChange }: WeatherPickerProps) {
  return (
    <View className="flex-row" accessibilityRole="radiogroup">
      {weathers.map((w) => {
        const selected = value === w.id;
        return (
          <Pressable
            key={w.id}
            accessibilityRole="radio"
            accessibilityLabel={w.label}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(w.id)}
            className="flex-1 items-center gap-2 active:opacity-70"
          >
            <View
              className={cn(
                'h-[52px] w-[52px] items-center justify-center rounded-card ios:shadow-card android:elevation-card',
                selected ? 'border-2 border-primary bg-soft-blue' : 'border border-divider bg-surface',
              )}
            >
              <Image source={w.image} style={{ width: 41, height: 41 }} />
            </View>
            <Text className={cn('text-13', selected ? 'font-noto-bold text-primary' : 'font-noto text-ink-sub')}>
              {w.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
