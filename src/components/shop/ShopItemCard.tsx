import { Pressable, Text, View } from 'react-native';

import type { ShopItem } from '@/apis/shop.api';
import { STAT_LABELS } from '@/components/character/characterProfile';
import IconSlot from '@/components/shop/IconSlot';
import ShopItemThumb from '@/components/shop/ShopItemThumb';
import { formatPoint, getLockedLevel, getLockLabel, getShopItemImage } from '@/components/shop/shopItemView';
import { cn } from '@/lib/utils';

interface ShopItemCardProps {
  item: ShopItem;
  /** 계정 레벨 (해금 레벨 기준) */
  accountLevel: number;
  onPress: (item: ShopItem) => void;
}

/**
 * 상품 카드 (2열 그리드의 한 칸).
 * - 구매 가능: 흰 카드 / 이미지 / 이름 / 배고픔 회복량(간식)·설명(가구) / 가격 + 가진 개수·보유 중
 * - 계정 레벨 미달: 회색 점선 카드 + 이미지 블러, 가격 대신 "Lv.N이 되면 열려요"
 */
export default function ShopItemCard({ item, accountLevel, onPress }: ShopItemCardProps) {
  const lockedLevel = getLockedLevel(item, accountLevel);
  const locked = lockedLevel !== null;
  const isSnack = item.category === 'snack';
  const ownedUnique = item.ownershipType === 'unique' && item.owned;
  const disabled = locked || ownedUnique;

  const subText = isSnack ? `${STAT_LABELS.fullness} +${item.hungerRestore ?? 0}` : (item.description ?? '');

  const a11yLabel = locked
    ? `${item.name}, ${getLockLabel(lockedLevel)}`
    : `${item.name}, ${formatPoint(item.price)}${ownedUnique ? ', 보유 중' : ''}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => onPress(item)}
      className={cn(
        'flex-1 rounded-card border p-4 active:opacity-80',
        locked ? 'border-dashed border-tile-off-line bg-tile-off' : 'border-line bg-surface',
      )}
    >
      <ShopItemThumb
        image={getShopItemImage(item)}
        dimmed={locked}
        className="h-[104px] w-full rounded-button"
        imageClassName="h-16 w-16"
      />

      <Text className={cn('mt-3 font-noto-bold text-16', locked ? 'text-ink-faint' : 'text-ink')} numberOfLines={1}>
        {item.name}
      </Text>
      <Text
        className={cn(
          'text-12',
          locked ? 'font-noto text-ink-faint' : isSnack ? 'font-noto-bold text-accent-blue' : 'font-noto text-ink-sub',
        )}
        numberOfLines={1}
      >
        {subText}
      </Text>

      <View className="mt-3 h-5 flex-row items-center justify-between">
        {locked ? (
          <View className="flex-1 flex-row items-center gap-1">
            <IconSlot className="h-3.5 w-3.5" />
            <Text className="flex-1 font-noto-medium text-12 text-ink-sub" numberOfLines={1}>
              {getLockLabel(lockedLevel)}
            </Text>
          </View>
        ) : (
          <>
            <View className="flex-row items-center gap-1.5">
              <IconSlot className="h-4 w-4" />
              <Text className="font-noto-bold text-13 text-ink">{formatPoint(item.price)}</Text>
            </View>
            {item.ownershipType === 'stackable' ? (
              <Text className="font-noto text-12 text-ink-sub">가진 {item.ownedQuantity ?? 0}개</Text>
            ) : (
              ownedUnique && <Text className="font-noto-bold text-12 text-accent-green">보유 중</Text>
            )}
          </>
        )}
      </View>
    </Pressable>
  );
}
