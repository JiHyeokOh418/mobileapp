import { Image, Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import type { Season, ShopItem } from '@/apis/shop.api';
import PriceLabel, { PRICE_TAG_HEIGHT } from '@/components/shop/convenience/PriceLabel';
import type { ShelfLayout } from '@/components/shop/convenience/shelfLayout';
import { getLockedLevel, getShopItemImage, SEASON_LABEL } from '@/components/shop/shopItemView';
import { colors } from '@/theme';

const SHELF_IMAGE = require('@/assets/images/shop/shelf.png');

/** 한 칸에 놓는 간식 수 (보이는 칸 폭을 반씩) */
const ITEMS_PER_ROW = 2;
/** 상품을 놓는 칸 수 (1단 Lv.1·5, 2단 Lv.10·15). 3단은 안내 팻말 */
const ITEM_ROWS = 2;
/** 누르면 살짝 들썩인 뒤 구매 시트를 연다 */
const HOP_MS = 120;
/**
 * 간식 그림(32×32 원본) 아래쪽 투명 여백 (px, 아이템 id 별 측정값).
 * 그림 상자 바닥이 아니라 실제 그림 바닥을 선반에 붙이려고 이만큼 더 내린다
 */
const SNACK_BOTTOM_GAP_32: Partial<Record<number, number>> = {
  3: 1, 4: 5, 5: 5, 6: 3, // 봄
  7: 3, 8: 3, 9: 3, 10: 1, // 여름
  11: 2, 12: 1, 13: 1, 14: 3, // 가을
  15: 5, 16: 5, 17: 4, 18: 4, // 겨울
};
const SNACK_SOURCE_SIZE = 32;
/** 간식 바닥이 선반 턱 윗면에 얹히도록 턱 높이의 이만큼 아래에 닿게 한다 (턱 앞면보다 뒤쪽) */
const SIT_DEPTH_RATIO = 0.22;
/** 가격표를 거는 위치: 선반 턱 위에서 턱 높이의 이만큼 내려온 곳 (아래로 늘어져 칸을 조금 가린다) */
const TAG_TOP_RATIO = 0.18;

interface SnackShelfProps {
  layout: ShelfLayout;
  /** 이번 계절 간식 (해금 레벨 순) */
  items: ShopItem[];
  accountLevel: number;
  season: Season;
  onPressItem: (item: ShopItem) => void;
}

/**
 * 편의점 간식 진열대. 진열대 그림 위에 간판 문구, 1·2단에 간식(칸마다 2개)과 선반 턱 가격 라벨,
 * 3단에 "레벨이 오르면 새 간식이 들어와요" 팻말을 올린다. 좌표는 모두 shelfLayout 계산값(런타임)이라 style 로 준다.
 */
export default function SnackShelf({ layout, items, accountLevel, season, onPressItem }: SnackShelfProps) {
  const colWidth = (layout.innerRight - layout.innerLeft) / ITEMS_PER_ROW;
  const noticeRow = layout.rows[ITEM_ROWS];

  return (
    <>
      <Image
        source={SHELF_IMAGE}
        resizeMode="stretch"
        className="absolute"
        style={{ left: layout.left, top: layout.top, width: layout.width, height: layout.height }}
        accessibilityIgnoresInvertColors
      />

      {/* 간판: 파랑 띠 + 이번 계절 */}
      <View
        className="absolute justify-center pl-3"
        style={{ left: layout.sign.left, top: layout.sign.top, width: layout.sign.width, height: layout.sign.height }}
      >
        <View className="self-start rounded-[4px] bg-cvs-blue px-2 py-0.5">
          <Text className="font-noto-bold text-11 text-on-primary">SEASON SNACK</Text>
        </View>
        <Text className="mt-1 font-noto-bold text-20 text-cvs-blue-deep" accessibilityRole="header">
          이번 계절 간식 · {SEASON_LABEL[season]}
        </Text>
        <Text className="font-noto text-12 text-ink-sub">계절이 바뀌면 새 간식이 나와요</Text>
      </View>

      {items.slice(0, ITEM_ROWS * ITEMS_PER_ROW).map((item, index) => {
        const row = layout.rows[Math.floor(index / ITEMS_PER_ROW)];
        const colLeft = layout.innerLeft + (index % ITEMS_PER_ROW) * colWidth;
        return (
          <ShelfSlot
            key={item.itemId}
            item={item}
            lockedLevel={getLockedLevel(item, accountLevel)}
            size={layout.itemSize}
            left={colLeft}
            width={colWidth}
            ledgeTop={row.ledgeTop}
            ledgeHeight={row.ledgeHeight}
            onPress={onPressItem}
          />
        );
      })}

      {/* 3단: 안내 팻말 */}
      <View
        className="absolute items-start justify-center pl-3"
        style={{ left: layout.innerLeft, top: noticeRow.top, width: layout.innerRight - layout.innerLeft, height: noticeRow.ledgeTop - noticeRow.top }}
      >
        <View className="-rotate-2 rounded-md border-2 border-cvs-blue bg-cvs-paper px-3 py-1.5">
          <Text className="font-noto-bold text-13 text-cvs-blue-deep">레벨이 오르면</Text>
          <Text className="font-noto-bold text-13 text-cvs-blue-deep">새 간식이 들어와요!</Text>
        </View>
      </View>
    </>
  );
}

interface ShelfSlotProps {
  item: ShopItem;
  lockedLevel: number | null;
  size: number;
  /** 칸 안 이 상품 자리의 가로 범위 */
  left: number;
  width: number;
  ledgeTop: number;
  ledgeHeight: number;
  onPress: (item: ShopItem) => void;
}

/** 선반 한 자리: 선반 턱 위에 선 간식 + 턱 앞 가격 라벨. 잠김이면 실루엣 + 입고 예정 스티커 */
function ShelfSlot({ item, lockedLevel, size, left, width, ledgeTop, ledgeHeight, onPress }: ShelfSlotProps) {
  const reduceMotion = useReducedMotion();
  const hop = useSharedValue(0);
  const hopStyle = useAnimatedStyle(() => ({ transform: [{ translateY: hop.value }] }));
  const image = getShopItemImage(item);
  const locked = lockedLevel !== null;
  const owned = item.ownedQuantity ?? 0;

  const press = () => {
    if (reduceMotion) {
      onPress(item);
      return;
    }
    hop.set(withSequence(withTiming(-8, { duration: HOP_MS }), withTiming(0, { duration: HOP_MS })));
    setTimeout(() => onPress(item), HOP_MS * 2);
  };

  // 그림의 실제 바닥(투명 여백 제외)이 선반 턱 윗면에 얹히게, 가격표는 턱 앞면에 걸어 아래로 늘어뜨린다
  const bottomGap = ((SNACK_BOTTOM_GAP_32[item.itemId] ?? 0) / SNACK_SOURCE_SIZE) * size;
  const itemTop = ledgeTop + ledgeHeight * SIT_DEPTH_RATIO - size + bottomGap;
  const labelTop = ledgeTop + ledgeHeight * TAG_TOP_RATIO;

  return (
    <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          locked ? `${item.name}, Lv.${lockedLevel}에 입고 예정` : `${item.name}, ${item.price}포인트${owned > 0 ? `, ${owned}개 가지고 있음` : ''}`
        }
        accessibilityHint={locked ? undefined : '눌러서 사기'}
        onPress={press}
        // 터치 영역: 간식 그림 + 가격 라벨까지 (최소 44dp 이상)
        className="absolute items-center"
        style={{ left, top: itemTop, width, height: labelTop + PRICE_TAG_HEIGHT - itemTop }}
      >
        <Animated.View style={hopStyle}>
          {image &&
            (locked ? (
              // 잠긴 간식은 무엇인지 모양만 보이는 실루엣
              <View className="opacity-60">
                <Image source={image} resizeMode="contain" tintColor={colors['cvs-silhouette']} style={{ width: size, height: size }} />
              </View>
            ) : (
              <Image source={image} resizeMode="contain" style={{ width: size, height: size }} />
            ))}
        </Animated.View>

        {locked && (
          <View className="absolute top-1 rotate-[-8deg] rounded-[4px] bg-cvs-sticker px-1.5 py-0.5">
            <Text className="text-center font-noto-bold text-10 text-on-primary">입고 예정</Text>
            <Text className="text-center font-noto-bold text-12 text-on-primary">Lv.{lockedLevel}</Text>
          </View>
        )}
        {!locked && owned > 0 && (
          <View className="absolute right-2 top-0 h-6 min-w-6 items-center justify-center rounded-full bg-cvs-sticker px-1.5">
            <Text className="font-noto-bold text-11 text-on-primary">×{owned}</Text>
          </View>
        )}

        <View className="absolute" style={{ top: labelTop - itemTop }}>
          <PriceLabel name={item.name} price={item.price} lockedLevel={lockedLevel} />
        </View>
    </Pressable>
  );
}
