import { Pressable, ScrollView, Text } from 'react-native';

import type { Season } from '@/apis/shop.api';
import { SEASON_FILTERS, type SeasonFilter } from '@/components/collection/collectionView';
import { cn } from '@/lib/utils';

interface SeasonFilterChipsProps {
  value: SeasonFilter;
  onChange: (filter: SeasonFilter) => void;
  /** 계절별 모은 개수 (칩 라벨 옆 숫자). '전체'에는 숫자를 붙이지 않는다 */
  counts: Record<Season, number>;
}

/** 전체 / 봄 / 여름 / 가을 / 겨울 / 공통 칩 (꽃·간식 탭). 화면 폭을 넘으면 가로 스크롤 */
export default function SeasonFilterChips({ value, onChange, counts }: SeasonFilterChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      overScrollMode="never"
      // 좌우 여백까지 스크롤되도록 화면 가장자리로 넓히고 안쪽 여백을 다시 준다
      className="-mx-4"
      contentContainerClassName="gap-1.5 px-4"
    >
      {SEASON_FILTERS.map((filter) => {
        const selected = filter.id === value;
        const label = filter.id === 'all' ? filter.label : `${filter.label} ${counts[filter.id]}`;
        return (
          <Pressable
            key={filter.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(filter.id)}
            className={cn(
              'h-8 items-center justify-center rounded-full border px-3 active:opacity-80',
              selected ? 'border-primary bg-primary' : 'border-line bg-surface',
            )}
          >
            <Text className={cn('text-12', selected ? 'font-noto-bold text-on-primary' : 'font-noto-medium text-ink-sub')}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
