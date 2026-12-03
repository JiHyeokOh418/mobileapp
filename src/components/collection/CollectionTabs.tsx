import { Pressable, Text, View } from 'react-native';

import { COLLECTION_TABS, type CollectionTab } from '@/components/collection/collectionView';
import { cn } from '@/lib/utils';

interface CollectionTabsProps {
  value: CollectionTab;
  onChange: (tab: CollectionTab) => void;
}

/** 꽃 / 표정 / 계절 아이템 세그먼트 탭 (높이 44, 회색 트랙 안에 파란 선택 알약 — 포인트샵 탭과 같은 모양) */
export default function CollectionTabs({ value, onChange }: CollectionTabsProps) {
  return (
    <View accessibilityRole="tablist" className="h-11 flex-row rounded-button border border-line bg-tile-off p-1">
      {COLLECTION_TABS.map((tab) => {
        const selected = tab.id === value;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.id)}
            className={cn(
              'flex-1 items-center justify-center rounded-[9px]',
              selected && 'border border-accent-blue bg-primary',
            )}
          >
            <Text className={cn('text-14', selected ? 'font-noto-bold text-on-primary' : 'font-noto-medium text-ink-sub')}>
              {tab.tabLabel}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
