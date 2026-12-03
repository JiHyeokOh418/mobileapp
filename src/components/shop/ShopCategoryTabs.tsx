import { Pressable, Text, View } from 'react-native';

import { SHOP_TABS, type ShopTab } from '@/components/shop/shopItemView';
import { cn } from '@/lib/utils';

interface ShopCategoryTabsProps {
  value: ShopTab;
  onChange: (tab: ShopTab) => void;
}

/** 간식 / 가구 세그먼트 탭 (높이 44, 회색 트랙 안에 파란 선택 알약) */
export default function ShopCategoryTabs({ value, onChange }: ShopCategoryTabsProps) {
  return (
    <View accessibilityRole="tablist" className="h-11 flex-row rounded-button border border-line bg-tile-off p-1">
      {SHOP_TABS.map((tab) => {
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
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
