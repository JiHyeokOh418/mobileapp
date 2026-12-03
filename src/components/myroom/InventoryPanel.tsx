import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, Text, View } from 'react-native';

import type { BagItem } from '@/apis/bag.api';
import type { Season } from '@/apis/shop.api';
import { getItemImage } from '@/components/item/itemAssets';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

const COLUMNS = 4;

/** 계절 배지 (사계절·계절 없음은 배지 없음) */
const SEASON_BADGE: Partial<Record<Season, { label: string; className: string }>> = {
  spring: { label: '봄', className: 'bg-season-spring' },
  summer: { label: '여름', className: 'bg-season-summer' },
  autumn: { label: '가을', className: 'bg-season-autumn' },
  winter: { label: '겨울', className: 'bg-season-winter' },
};

/** 4개씩 행으로 나눈다. 마지막 행이 모자라면 빈 칸(null)으로 채워 칸 너비를 유지한다 */
function toRows(items: BagItem[]): (BagItem | null)[][] {
  const rows: (BagItem | null)[][] = [];
  for (let i = 0; i < items.length; i += COLUMNS) {
    const row: (BagItem | null)[] = items.slice(i, i + COLUMNS);
    while (row.length < COLUMNS) row.push(null);
    rows.push(row);
  }
  return rows;
}

interface InventoryPanelProps {
  /** 표시할 가방 아이템 (기본 아이템은 화면에서 미리 걸러서 넘긴다) */
  items: BagItem[];
  onClose: () => void;
  onPressItem: (itemId: number) => void;
}

/** 가방 열림 영역: 구분선 → "보유 아이템" 헤더 → 4열 아이템 그리드 (계절 배지 + 2개 이상이면 개수) */
export default function InventoryPanel({ items, onClose, onPressItem }: InventoryPanelProps) {
  return (
    <View>
      <View className="mt-4 h-px bg-divider" />

      <View className="mt-4 flex-row items-start justify-between">
        <View className="flex-1">
          <Text className="font-noto-bold text-18 text-ink">보유 아이템</Text>
          <Text className="font-noto text-12 text-ink-sub">간식을 주면 마음이의 배고픔이 채워져요</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="가방 닫기"
          onPress={onClose}
          className="-mr-2.5 h-11 w-11 items-center justify-center active:opacity-60"
        >
          <Ionicons name="chevron-down" size={22} color={colors['ink-sub']} />
        </Pressable>
      </View>

      {items.length === 0 ? (
        <View className="mt-3 h-20 items-center justify-center rounded-card border border-dashed border-item-line">
          <Text className="font-noto text-13 text-ink-sub">아직 가진 아이템이 없어요</Text>
        </View>
      ) : (
        <View className="mt-3 gap-2">
          {toRows(items).map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row gap-2">
              {row.map((item, colIndex) => {
                if (!item) return <View key={`empty-${colIndex}`} className="flex-1" />;
                const badge = item.season ? SEASON_BADGE[item.season] : undefined;
                const image = getItemImage(item.itemId);
                return (
                  <Pressable
                    key={item.itemId}
                    accessibilityRole="button"
                    accessibilityLabel={`${badge ? `${badge.label} 아이템 ` : ''}${item.name} ${item.quantity}개`}
                    onPress={() => onPressItem(item.itemId)}
                    className="aspect-square flex-1 items-center justify-center rounded-card border border-item-line bg-surface active:opacity-80"
                  >
                    {image ? (
                      <Image source={image} resizeMode="contain" className="h-[50px] w-[50px]" />
                    ) : (
                      <View className="h-[50px] w-[50px] rounded-button bg-placeholder" />
                    )}
                    {badge && (
                      <View
                        className={cn(
                          'absolute left-1.5 top-1.5 h-[18px] justify-center rounded-full px-1.5',
                          badge.className,
                        )}
                      >
                        <Text className="font-noto-bold text-10 text-on-primary">{badge.label}</Text>
                      </View>
                    )}
                    {item.quantity > 1 && (
                      <Text className="absolute bottom-1 right-2 font-noto-bold text-11 text-ink-sub">
                        ×{item.quantity}
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
