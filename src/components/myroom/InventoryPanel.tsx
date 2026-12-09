import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, Text, View } from 'react-native';

import type { BagItem } from '@/apis/bag.api';
import type { Season } from '@/apis/shop.api';
import { getItemImage } from '@/components/item/itemAssets';
import NamePlate from '@/components/myroom/NamePlate';
import { cn, toRows } from '@/lib/utils';
import { colors } from '@/theme';

const COLUMNS = 4;

/** 계절 배지 (사계절·계절 없음은 배지 없음) */
const SEASON_BADGE: Partial<Record<Season, { label: string; className: string }>> = {
  spring: { label: '봄', className: 'bg-season-spring' },
  summer: { label: '여름', className: 'bg-season-summer' },
  autumn: { label: '가을', className: 'bg-season-autumn' },
  winter: { label: '겨울', className: 'bg-season-winter' },
};

/** 아이템 칸 크림색 바탕과 아래 두께감 (className 으로 줄 수 없어 style 로 전달) */
const SLOT_STYLE = {
  backgroundImage: `linear-gradient(180deg, ${colors['room-tile-top']} 0%, ${colors['room-tile-bottom']} 100%)`,
  boxShadow: `inset 0px -4px 0px ${colors['room-tile-shade']}`,
} as const;

interface InventoryPanelProps {
  /** 표시할 가방 아이템 (기본 아이템은 화면에서 미리 걸러서 넘긴다) */
  items: BagItem[];
  onClose: () => void;
  onPressItem: (itemId: number) => void;
}

/**
 * 가방 서랍 (나무판 안 크림색 서랍): "보유 아이템" 이름표 + 안내 → 4열 아이템 칸 (계절 배지 + 2개 이상이면 개수).
 * 마지막 줄이 모자라면 점선 빈 칸으로 채워서 아이템만 덩그러니 보이지 않게 한다
 */
export default function InventoryPanel({ items, onClose, onPressItem }: InventoryPanelProps) {
  return (
    <View className="mx-3 mt-1 rounded-2xl bg-room-drawer p-3">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 items-start">
          <NamePlate text="보유 아이템" size="md" />
          <Text className="mt-1.5 font-noto-bold text-12 text-room-ink-sub">간식을 주면 마음이의 포만감이 채워져요</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="가방 닫기"
          onPress={onClose}
          hitSlop={8}
          className="h-[30px] w-[30px] items-center justify-center rounded-full border-2 border-room-slot-line bg-room-tile-bottom active:opacity-60"
        >
          <Ionicons name="close" size={18} color={colors['room-ink-sub']} />
        </Pressable>
      </View>

      {items.length === 0 ? (
        <View className="mt-3 h-20 items-center justify-center rounded-2xl border-2 border-dashed border-room-slot-empty">
          <Text className="font-noto-bold text-13 text-room-ink-sub">아직 가진 아이템이 없어요</Text>
        </View>
      ) : (
        <View className="mt-3 gap-2">
          {toRows(items, COLUMNS).map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row gap-2">
              {row.map((item, colIndex) => {
                if (!item) {
                  // 빈 칸 자리 (점선)
                  return (
                    <View
                      key={`empty-${colIndex}`}
                      className="aspect-square flex-1 rounded-2xl border-2 border-dashed border-room-slot-empty bg-room-slot-empty-bg"
                    />
                  );
                }
                const badge = item.season ? SEASON_BADGE[item.season] : undefined;
                const image = getItemImage(item.itemId);
                return (
                  <Pressable
                    key={item.itemId}
                    accessibilityRole="button"
                    accessibilityLabel={`${badge ? `${badge.label} 아이템 ` : ''}${item.name} ${item.quantity}개`}
                    onPress={() => onPressItem(item.itemId)}
                    className="aspect-square flex-1 items-center justify-center rounded-2xl border-2 border-room-slot-line active:opacity-80"
                    style={SLOT_STYLE}
                  >
                    {image ? (
                      <Image source={image} resizeMode="contain" className="h-[46px] w-[46px]" />
                    ) : (
                      <View className="h-[46px] w-[46px] rounded-button bg-placeholder" />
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
                      <Text className="absolute bottom-1 right-2 font-noto-bold text-11 text-room-ink-sub">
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
