import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import type { InventoryItem, Season } from '@/mocks/myroom';
import { colors } from '@/theme';

const COLUMNS = 4;

const SEASON_BADGE: Record<Season, { label: string; className: string }> = {
  winter: { label: '겨울', className: 'bg-season-winter' },
  autumn: { label: '가을', className: 'bg-season-autumn' },
};

/** 4개씩 행으로 나눈다. 마지막 행이 모자라면 빈 칸(null)으로 채워 칸 너비를 유지한다 */
function toRows(items: InventoryItem[]): (InventoryItem | null)[][] {
  const rows: (InventoryItem | null)[][] = [];
  for (let i = 0; i < items.length; i += COLUMNS) {
    const row: (InventoryItem | null)[] = items.slice(i, i + COLUMNS);
    while (row.length < COLUMNS) row.push(null);
    rows.push(row);
  }
  return rows;
}

interface InventoryPanelProps {
  items: InventoryItem[];
  onClose: () => void;
  onPressItem: (id: string) => void;
}

/** 가방 열림 영역: 구분선 → "보유 아이템" 헤더 → 4열 아이템 그리드 */
export default function InventoryPanel({ items, onClose, onPressItem }: InventoryPanelProps) {
  return (
    <View>
      <View className="mt-4 h-px bg-divider" />

      <View className="mt-4 flex-row items-start justify-between">
        <View className="flex-1">
          <Text className="font-noto-bold text-18 text-ink">보유 아이템</Text>
          <Text className="font-noto text-12 text-ink-sub">계절 간식을 주면 꽃 피울 힘이 생겨요</Text>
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

      <View className="mt-3 gap-2">
        {toRows(items).map((row, rowIndex) => (
          <View key={rowIndex} className="flex-row gap-2">
            {row.map((item, colIndex) =>
              item ? (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${SEASON_BADGE[item.season].label} 아이템 ${item.name}`}
                  onPress={() => onPressItem(item.id)}
                  className="aspect-square flex-1 items-center justify-center rounded-card border border-item-line bg-surface active:opacity-80"
                >
                  {item.image ? (
                    <Image source={item.image} resizeMode="contain" className="h-[50px] w-[50px]" />
                  ) : (
                    <View className="h-[50px] w-[50px] rounded-button bg-placeholder" />
                  )}
                  <View
                    className={cn(
                      'absolute left-1.5 top-1.5 h-[18px] justify-center rounded-full px-1.5',
                      SEASON_BADGE[item.season].className,
                    )}
                  >
                    <Text className="font-noto-bold text-10 text-on-primary">{SEASON_BADGE[item.season].label}</Text>
                  </View>
                </Pressable>
              ) : (
                <View key={`empty-${colIndex}`} className="flex-1" />
              ),
            )}
          </View>
        ))}
      </View>
    </View>
  );
}
