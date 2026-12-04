import { Pressable, ScrollView, Text } from 'react-native';

import { NOTIFICATION_CATEGORIES, type NotificationCategory } from '@/components/notification/notificationView';
import { cn } from '@/lib/utils';

interface CategoryChipsProps {
  value: NotificationCategory;
  onChange: (category: NotificationCategory) => void;
}

/** 전체 / 성장 / 돌봄 / 도감 칩 (화면-18). 화면 폭을 넘으면 가로 스크롤 */
export default function CategoryChips({ value, onChange }: CategoryChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      overScrollMode="never"
      // 좌우 여백까지 스크롤되도록 화면 가장자리로 넓히고 안쪽 여백을 다시 준다
      className="-mx-4 grow-0"
      contentContainerClassName="gap-2 px-4"
    >
      {NOTIFICATION_CATEGORIES.map((category) => {
        const selected = category.id === value;
        return (
          <Pressable
            key={category.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(category.id)}
            className={cn(
              'h-[30px] items-center justify-center rounded-full border px-3.5 active:opacity-80',
              selected ? 'border-primary bg-primary' : 'border-line bg-surface',
            )}
          >
            <Text className={cn('text-13', selected ? 'font-noto-bold text-on-primary' : 'font-noto-medium text-ink-sub')}>
              {category.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
