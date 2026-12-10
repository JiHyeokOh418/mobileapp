import { Pressable, Text, View } from 'react-native';

import type { Season } from '@/apis/shop.api';
import { BOOK_TONE } from '@/components/collection/StickerBook';
import { SEASON_FILTERS, type CollectionTab, type SeasonFilter } from '@/components/collection/collectionView';
import { PAPER_BORDER } from '@/components/scene/paper';
import { cn } from '@/lib/utils';

interface SeasonFilterChipsProps {
  /** 지금 보는 도감 (고른 칩 색이 책 색을 따른다) */
  tab: CollectionTab;
  value: SeasonFilter;
  onChange: (filter: SeasonFilter) => void;
  /** 계절별 모은 개수 (칩 라벨 옆 숫자). '전체'에는 숫자를 붙이지 않는다 */
  counts: Record<Season, number>;
}

/** 전체 / 봄 / 여름 / 가을 / 겨울 / 공통 칩 (꽃·간식 탭). 한 줄을 같은 너비로 나눠 양 끝을 맞춘다 */
export default function SeasonFilterChips({ tab, value, onChange, counts }: SeasonFilterChipsProps) {
  const tone = BOOK_TONE[tab];

  return (
    <View className="flex-row gap-1.5">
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
              'h-8 min-w-0 flex-1 items-center justify-center rounded-full border active:opacity-80',
              selected ? cn(tone.soft, tone.edge) : 'bg-surface',
            )}
            // 고르지 않은 칩 테두리는 종이 카드와 같은 베이지
            style={selected ? undefined : { borderColor: PAPER_BORDER }}
          >
            <Text
              className={cn('text-12', selected ? cn('font-noto-bold', tone.ink) : 'font-noto-medium text-ink-sub')}
              numberOfLines={1}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
