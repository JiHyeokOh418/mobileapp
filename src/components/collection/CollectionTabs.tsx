import { Pressable, Text, View } from 'react-native';

import { BOOK_TONE } from '@/components/collection/StickerBook';
import { COLLECTION_TABS, type CollectionTab } from '@/components/collection/collectionView';
import Emoji, { type EmojiName } from '@/components/common/Emoji';
import { cn } from '@/lib/utils';

/** 탭 아이콘 (하단 탭바처럼 아이콘 위 · 이름 아래) */
const TAB_ICON: Record<CollectionTab, EmojiName> = {
  flower: 'blossom',
  expression: 'smiling_face_with_smiling_eyes',
  snack: 'cookie',
};
/** 고른 탭은 아이콘을 크게, 나머지는 작고 흐리게 */
const ICON_SIZE_ACTIVE = 36;
const ICON_SIZE = 30;

interface CollectionTabsProps {
  value: CollectionTab;
  onChange: (tab: CollectionTab) => void;
}

/**
 * 꽃 / 표정 / 계절 아이템 탭 (높이 66, 테두리 없는 투명한 줄).
 * 하단 탭바처럼 고른 탭 아이콘 뒤에 연한 알약 바탕을 깔고, 색은 지금 보는 책 색을 따른다
 */
export default function CollectionTabs({ value, onChange }: CollectionTabsProps) {
  const tone = BOOK_TONE[value];

  return (
    <View accessibilityRole="tablist" className="h-[66px] flex-row items-center px-2">
      {COLLECTION_TABS.map((tab) => {
        const selected = tab.id === value;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityLabel={tab.tabLabel}
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.id)}
            className="flex-1 items-center gap-[3px] active:opacity-70"
          >
            <View className={cn('h-11 w-16 items-center justify-center rounded-full', selected && tone.soft)}>
              {/* iOS 는 흑백 필터가 없어 고르지 않은 아이콘은 흐리게만 한다 */}
              <View className={cn(!selected && 'opacity-50')}>
                <Emoji name={TAB_ICON[tab.id]} size={selected ? ICON_SIZE_ACTIVE : ICON_SIZE} />
              </View>
            </View>
            <Text className={cn('text-12', selected ? cn('font-noto-bold', tone.ink) : 'font-noto-medium text-ink-muted')}>
              {tab.tabLabel}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
