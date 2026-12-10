import { Image, Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import type { ShopItem } from '@/apis/shop.api';
import { getFurnitureKey } from '@/components/item/itemAssets';
import { FURNITURE_SPECS, getFurnitureFrame, type FurniturePlacement } from '@/components/myroom/furnitureAssets';
import PriceTag, { PRICE_TAG_HEIGHT } from '@/components/shop/furniture/PriceTag';
import { getHallBackgroundFrame, type HallSpec } from '@/components/shop/furniture/showroomLayout';
import { getLockedLevel } from '@/components/shop/shopItemView';
import { colors, layout } from '@/theme';

/** 누르면 살짝 들썩인 뒤 구매 시트를 연다 */
const HOP_MS = 120;
/** 작은 소품(우체통·버섯)도 누르기 쉽게 터치 영역 최소 크기 */
const MIN_TOUCH = 44;
/** 가구 바닥선과 가격 태그 사이 */
const TAG_GAP = 4;

interface FurnitureShowroomProps {
  hall: HallSpec;
  /** 이 가게에서 파는 가구 (shop 응답에서 가구만) */
  items: ShopItem[];
  accountLevel: number;
  screenWidth: number;
  screenHeight: number;
  /** 바닥(가구 배치 구역) 윗변의 화면 y */
  floorTop: number;
  onPressItem: (item: ShopItem) => void;
}

interface Exhibit {
  placement: FurniturePlacement;
  item: ShopItem;
  frame: ReturnType<typeof getFurnitureFrame>;
}

/**
 * 가구점 쇼룸 한 관: 배경 + 프리셋 자리에 놓인 가구 + 발치 가격 태그.
 * 마이룸과 같은 바닥 좌표(floorHeight)와 getFurnitureFrame 으로 그려서 방에 놓았을 때와 같은 크기다.
 */
export default function FurnitureShowroom({
  hall,
  items,
  accountLevel,
  screenWidth,
  screenHeight,
  floorTop,
  onPressItem,
}: FurnitureShowroomProps) {
  const floor = { left: 0, top: floorTop, width: screenWidth, height: layout.room.floorHeight };

  // 프리셋 자리에 서버 상품을 붙이고, 뒤(바닥선이 위)부터 그린다
  const exhibits = hall.placements
    .flatMap((placement): Exhibit[] => {
      const item = items.find((candidate) => getFurnitureKey(candidate.itemId) === placement.key);
      return item ? [{ placement, item, frame: getFurnitureFrame(placement, floor) }] : [];
    })
    .sort((a, b) => a.frame.baseBottomY - b.frame.baseBottomY);

  return (
    <>
      <Image
        source={hall.background}
        resizeMode="cover"
        className="absolute"
        // 배경 크기·위치는 화면 크기로 계산하는 값
        style={getHallBackgroundFrame(hall, screenWidth, screenHeight, floorTop)}
        accessibilityIgnoresInvertColors
      />
      {exhibits.map((exhibit) => (
        <ExhibitSlot
          key={exhibit.placement.key}
          exhibit={exhibit}
          lockedLevel={getLockedLevel(exhibit.item, accountLevel)}
          onPress={onPressItem}
        />
      ))}
    </>
  );
}

function ExhibitSlot({
  exhibit,
  lockedLevel,
  onPress,
}: {
  exhibit: Exhibit;
  lockedLevel: number | null;
  onPress: (item: ShopItem) => void;
}) {
  const { item, frame, placement } = exhibit;
  const reduceMotion = useReducedMotion();
  const hop = useSharedValue(0);
  const hopStyle = useAnimatedStyle(() => ({ transform: [{ translateY: hop.value }] }));
  const locked = lockedLevel !== null;
  // 가구는 하나만 가질 수 있어서 이미 가진 가구는 다시 살 수 없다
  const owned = item.owned;
  const purchasable = !locked && !owned;

  const press = () => {
    if (!purchasable) return;
    if (reduceMotion) {
      onPress(item);
      return;
    }
    hop.set(withSequence(withTiming(-6, { duration: HOP_MS }), withTiming(0, { duration: HOP_MS })));
    setTimeout(() => onPress(item), HOP_MS * 2);
  };

  // 터치 영역: 가구 그림 + 발치 가격 태그. 작은 소품은 최소 44dp 로 넓힌다
  const tagTop = frame.baseBottomY + TAG_GAP;
  const width = Math.max(frame.width, MIN_TOUCH);
  const left = frame.baseCenterX - width / 2;
  const top = Math.min(frame.top, tagTop + PRICE_TAG_HEIGHT - MIN_TOUCH);
  const height = tagTop + PRICE_TAG_HEIGHT - top;
  const spec = FURNITURE_SPECS[placement.key];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        locked
          ? `${item.name}, Lv.${lockedLevel}에 전시 예정`
          : owned
            ? `${item.name}, 이미 가지고 있음`
            : `${item.name}, ${item.price}포인트`
      }
      accessibilityHint={purchasable ? '눌러서 사기' : undefined}
      accessibilityState={{ disabled: !purchasable }}
      onPress={press}
      className="absolute items-center"
      // 가구 위치·크기는 바닥 좌표로 계산하는 값
      style={{ left, top, width, height }}
    >
      <Animated.View
        className="absolute"
        style={[{ left: frame.left - left, top: frame.top - top, width: frame.width, height: frame.height }, hopStyle]}
      >
        {locked ? (
          // 잠긴 가구는 천을 덮은 듯 모양만 보이는 실루엣
          <View className="h-full w-full opacity-70">
            <Image source={spec.image} resizeMode="contain" tintColor={colors['furn-silhouette']} className="h-full w-full" />
          </View>
        ) : (
          <Image source={spec.image} resizeMode="contain" className="h-full w-full" accessibilityIgnoresInvertColors />
        )}
      </Animated.View>

      <View className="absolute" style={{ top: tagTop - top }}>
        <PriceTag price={item.price} lockedLevel={lockedLevel} owned={owned} />
      </View>
    </Pressable>
  );
}
