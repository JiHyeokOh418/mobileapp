import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ShopItem } from '@/apis/shop.api';
import FullBleedContainer from '@/components/layout/FullBleedContainer';
import RoundIconButton from '@/components/layout/RoundIconButton';
import ReceiptSheet, { type ReceiptStep } from '@/components/shop/ReceiptSheet';
import FurnitureShowroom from '@/components/shop/furniture/FurnitureShowroom';
import PointLedger from '@/components/shop/furniture/PointLedger';
import { HALL_ORDER, HALLS, type ShowroomHall } from '@/components/shop/furniture/showroomLayout';
import { getLockedLevel, isVisibleInShop } from '@/components/shop/shopItemView';
import { usePointSummary } from '@/hooks/usePoints';
import { usePurchaseMutation, useShopQuery } from '@/hooks/useShop';
import { goBack } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

/** 위쪽 버튼 줄 높이 */
const TOP_BAR_HEIGHT = 44;
/** 아래 관 바꾸기 표지판 높이와 위아래 여백 */
const HALL_SWITCH_HEIGHT = 44;
const HALL_SWITCH_MARGIN = 16;

/**
 * 입장 연출: 검은 화면에서 천천히 밝아지며, 쇼룸이 세 걸음 위아래로 흔들리면서 조금씩 커진다(앞으로 다가감).
 * 걸음은 점점 잦아들고(진폭), 커지는 동안 드러나는 가장자리는 검은 배경이라 어두운 입구를 지나 들어가는 느낌.
 * 위아래 UI(간판·장부·표지판)는 흔들지 않고 걸음이 끝난 뒤 나타난다.
 */
const STEP_MS = 520;
const STEP_BOBS = [6, 4, 2];
const WALK_MS = STEP_MS * STEP_BOBS.length;
const WALK_START_SCALE = 0.92;
const BLACK_FADE_MS = 2000;
const HUD_FADE_MS = 400;
const HUD_DELAY_MS = WALK_MS;
const bobEasing = Easing.inOut(Easing.quad);

// 가구점 (쇼룸). 편의점(/shop)의 "가구점" 표지판으로 들어온다. 13번 상점 리뉴얼
// - 실내관(실내 가구) / 정원관(야외 가구) 두 관. 아래 표지판으로 오간다
// - 가구는 마이룸과 같은 바닥 좌표·크기로 프리셋 자리에 전시 (showroomLayout.ts). 누르면 영수증 시트로 구매
// - 배경까지 상태바 아래로 꽉 차게 FullBleedContainer
export default function FurnitureShop() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [hall, setHall] = useState<ShowroomHall>('indoor');
  const [purchase, setPurchase] = useState<{ item: ShopItem; step: ReceiptStep } | null>(null);
  const shopQuery = useShopQuery();
  const purchaseMutation = usePurchaseMutation();
  const shop = shopQuery.data;
  // 보유 포인트는 홈·마이룸과 같은 포인트 요약을 쓴다
  const pointBalance = usePointSummary().data?.pointBalance ?? null;

  // 입장 연출 (가구점은 들어올 때마다 새로 마운트된다). 동작 줄이기 설정이면 흔들림·확대는
  // reanimated 기본값(ReduceMotion.System)으로 바로 끝나고, 페이드만 남긴다
  const blackOpacity = useSharedValue(1);
  const hudOpacity = useSharedValue(0);
  const walkY = useSharedValue(0);
  const walkScale = useSharedValue(WALK_START_SCALE);
  useEffect(() => {
    blackOpacity.set(withTiming(0, { duration: BLACK_FADE_MS, easing: Easing.inOut(Easing.quad), reduceMotion: ReduceMotion.Never }));
    hudOpacity.set(withDelay(HUD_DELAY_MS, withTiming(1, { duration: HUD_FADE_MS, reduceMotion: ReduceMotion.Never }), ReduceMotion.Never));
    walkY.set(
      withSequence(
        ...STEP_BOBS.flatMap((bob) => [
          withTiming(bob, { duration: STEP_MS / 2, easing: bobEasing }),
          withTiming(0, { duration: STEP_MS / 2, easing: bobEasing }),
        ]),
      ),
    );
    walkScale.set(withTiming(1, { duration: WALK_MS, easing: Easing.out(Easing.quad) }));
  }, [blackOpacity, hudOpacity, walkY, walkScale]);
  const blackStyle = useAnimatedStyle(() => ({ opacity: blackOpacity.get() }));
  const hudStyle = useAnimatedStyle(() => ({ opacity: hudOpacity.get() }));
  // 쇼룸이 다 커지기 전까지만 뒤를 검게 (다 커진 뒤에는 원래 배경색)
  const walkBackdropStyle = useAnimatedStyle(() => ({ opacity: walkScale.get() < 1 ? 1 : 0 }));
  const walkStyle = useAnimatedStyle(() => ({ transform: [{ translateY: walkY.get() }, { scale: walkScale.get() }] }));

  const topBarTop = insets.top + layout.screenPaddingTop;
  const hallSwitchTop = height - insets.bottom - HALL_SWITCH_MARGIN - HALL_SWITCH_HEIGHT;
  // 바닥은 마이룸과 같은 높이로, 관 바꾸기 표지판 바로 위에 붙인다. 남는 위쪽은 벽(하늘)
  const floorTop = hallSwitchTop - HALL_SWITCH_MARGIN - layout.room.floorHeight;

  const furnitures = shop?.items.filter((item) => item.category === 'furniture' && isVisibleInShop(item, shop.season)) ?? [];

  // 잠긴 가구·이미 가진 가구는 쇼룸에서 막지만 한 번 더 막는다
  const openPurchase = (item: ShopItem) => {
    if (!shop || item.owned || getLockedLevel(item, shop.accountLevel) !== null) return;
    purchaseMutation.reset();
    setPurchase({ item, step: 'confirm' });
  };

  const confirmPurchase = (quantity: number) => {
    if (!purchase) return;
    purchaseMutation.mutate(
      { itemId: purchase.item.itemId, quantity },
      { onSuccess: () => setPurchase((prev) => prev && { ...prev, step: 'complete' }) },
    );
  };

  const goMyRoom = () => {
    setPurchase(null);
    // 스택에서 마이룸 탭까지 되돌아가면서 가방을 연다
    router.dismissTo({ pathname: '/my', params: { bag: 'open' } });
  };

  return (
    <FullBleedContainer>
      <Animated.View pointerEvents="none" className="absolute inset-0 bg-black" style={walkBackdropStyle} />
      {/* 쇼룸 층: 입장할 때 걸음 흔들림·다가가기 (애니메이션 값이라 style) */}
      <Animated.View pointerEvents="box-none" className="absolute inset-0" style={walkStyle}>
        {/* 관을 바꾸면 새 관이 살짝 밝아지며 나타난다 */}
        <Animated.View key={hall} entering={FadeIn.duration(220)} className="absolute inset-0">
          <FurnitureShowroom
            hall={HALLS[hall]}
            items={furnitures}
            accountLevel={shop?.accountLevel ?? 0}
            screenWidth={width}
            screenHeight={height}
            floorTop={floorTop}
            onPressItem={openPurchase}
          />
        </Animated.View>
      </Animated.View>

      {/* 검은 화면에서 밝아지기 (다 밝아진 뒤에도 터치를 막지 않음) */}
      <Animated.View pointerEvents="none" className="absolute inset-0 bg-black" style={blackStyle} />

      {!shop && (
        <View className="absolute inset-0 items-center justify-center gap-3">
          {shopQuery.isError ? (
            <>
              <Text className="font-noto-bold text-14 text-ink">가구점 문을 열지 못했어요</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => void shopQuery.refetch()}
                className="h-11 justify-center rounded-full bg-furn-walnut px-5 active:opacity-80"
              >
                <Text className="font-noto-bold text-14 text-on-primary">다시 시도</Text>
              </Pressable>
            </>
          ) : (
            <ActivityIndicator color={colors['furn-walnut']} />
          )}
        </View>
      )}

      {/* 위아래 UI 는 흔들지 않고 걸음이 끝나 갈 때 나타난다 */}
      <Animated.View pointerEvents="box-none" className="absolute inset-0" style={hudStyle}>
        {/* 위쪽 줄: 뒤로가기 / 가게 간판 / 장부 */}
        <View
          pointerEvents="box-none"
          className="absolute inset-x-0 flex-row items-center px-4"
          // 상태바 인셋은 기기마다 달라 className 으로 줄 수 없음 (ScreenContainer 와 같은 계산)
          style={{ top: topBarTop, height: TOP_BAR_HEIGHT }}
        >
          <RoundIconButton icon="chevron-back" accessibilityLabel="뒤로가기" onPress={() => goBack('/shop')} />
          <View className="flex-1 items-center" pointerEvents="none">
            <View className="rounded-md bg-furn-walnut px-3 py-1 ios:shadow-card android:elevation-card">
              <Text className="font-noto-bold text-13 tracking-wider text-furn-paper" accessibilityRole="header">
                마음 가구점 · {HALLS[hall].title}
              </Text>
            </View>
          </View>
          <PointLedger points={pointBalance} onPress={() => router.push('/points')} />
        </View>

        {/* 아래 줄: 왼쪽 "편의점으로" + 관 바꾸기 표지판 (남은 폭을 채워 서로 겹치지 않게) */}
        <View
          className="absolute inset-x-0 flex-row gap-2.5 px-4"
          // 아래 인셋에 맞춘 위치 (런타임 계산 값)
          style={{ top: hallSwitchTop, height: HALL_SWITCH_HEIGHT }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="편의점으로 가기"
            // 가구점은 편의점에서 들어오므로 뒤로 가면 편의점
            onPress={() => goBack('/shop')}
            className="h-full flex-row items-center gap-1 rounded-lg bg-furn-walnut pl-3 pr-4 active:opacity-80 ios:shadow-card android:elevation-card"
          >
            <Ionicons name="chevron-back" size={18} color={colors['furn-paper']} />
            <Text className="font-noto-bold text-14 text-furn-paper">편의점으로</Text>
          </Pressable>
          <View accessibilityRole="tablist" className="h-full flex-1 flex-row rounded-lg bg-furn-walnut-deep p-1 ios:shadow-card android:elevation-card">
            {HALL_ORDER.map((id) => {
              const selected = id === hall;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  onPress={() => setHall(id)}
                  className={cn('flex-1 items-center justify-center rounded-md active:opacity-80', selected && 'bg-furn-paper')}
                >
                  <Text className={cn('font-noto-bold text-14', selected ? 'text-furn-walnut-deep' : 'text-furn-paper/80')}>
                    {HALLS[id].title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Animated.View>

      {shop && pointBalance !== null && (
        <ReceiptSheet
          item={purchase?.item ?? null}
          step={purchase?.step ?? 'confirm'}
          tone="furniture"
          storeLabel={`마음 가구점 · ${HALLS[hall].title}`}
          pointBalance={pointBalance}
          isPurchasing={purchaseMutation.isPending}
          errorMessage={purchaseMutation.isError ? '결제하지 못했어요. 잠시 후 다시 시도해 주세요.' : null}
          onClose={() => setPurchase(null)}
          onConfirm={confirmPurchase}
          onGoMyRoom={goMyRoom}
        />
      )}
    </FullBleedContainer>
  );
}
