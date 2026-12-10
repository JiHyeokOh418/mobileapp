import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  type EntryExitAnimationFunction,
  useReducedMotion,
  withDelay,
  withSpring,
  type WithSpringConfig,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ShopItem } from '@/apis/shop.api';
import FullBleedContainer from '@/components/layout/FullBleedContainer';
import RoundIconButton from '@/components/layout/RoundIconButton';
import PointDisplay from '@/components/shop/convenience/PointDisplay';
import ReceiptSheet, { type ReceiptStep } from '@/components/shop/ReceiptSheet';
import { getShelfLayout } from '@/components/shop/convenience/shelfLayout';
import SnackShelf from '@/components/shop/convenience/SnackShelf';
import { getLockedLevel, isVisibleInShop, SEASON_LABEL } from '@/components/shop/shopItemView';
import { usePointSummary } from '@/hooks/usePoints';
import { usePurchaseMutation, useShopQuery } from '@/hooks/useShop';
import { goBack } from '@/lib/navigation';
import { colors, layout } from '@/theme';

const BACKGROUND = require('@/assets/images/shop/convenience-store.png');

/** 위쪽 버튼 줄(44) 아래와 진열대 사이 */
const TOP_BAR_HEIGHT = 44;
const SHELF_GAP = 14;
/** 오른쪽 아래 "가구점으로" 버튼 (가구점의 "편의점으로" 버튼과 같은 높이·여백) */
const STORE_LINK_HEIGHT = 44;
const STORE_LINK_MARGIN = 16;

/** 입장 연출: UI(포인트 LCD·가구점으로)는 빠르고 통통 튀게, 진열대는 반 박자 늦게 묵직하게 도착 */
const UI_POP_SPRING: WithSpringConfig = { damping: 14, stiffness: 320, mass: 0.8 };
const SHELF_SPRING: WithSpringConfig = { damping: 18, stiffness: 170, mass: 1 };
const SHELF_DELAY_MS = 160;

/** 화면 가장자리 밖(distance)에서 제자리로 튀어나오는 entering 연출 */
function enterFrom(edge: 'top' | 'bottom' | 'right', distance: number, spring: WithSpringConfig, delayMs = 0): EntryExitAnimationFunction {
  const from = edge === 'top' ? -distance : distance;
  return () => {
    'worklet';
    const to = withDelay(delayMs, withSpring(0, spring));
    return edge === 'right'
      ? { initialValues: { transform: [{ translateX: from }] }, animations: { transform: [{ translateX: to }] } }
      : { initialValues: { transform: [{ translateY: from }] }, animations: { transform: [{ translateY: to }] } };
  };
}

// 편의점 (간식 상점, 마이룸 상점 버튼에서 진입). 13번 상점 리뉴얼: 가게마다 개성 있는 UI
// - 공통은 왼쪽 위 뒤로가기 하나뿐. 포인트 잔액은 오른쪽 위 계산대 LCD
// - 배경까지 상태바 아래로 꽉 차게 FullBleedContainer, 진열대 좌표는 화면 크기로 계산(shelfLayout)
export default function ConvenienceStore() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [purchase, setPurchase] = useState<{ item: ShopItem; step: ReceiptStep } | null>(null);
  const shopQuery = useShopQuery();
  const purchaseMutation = usePurchaseMutation();
  const shop = shopQuery.data;
  // 보유 포인트는 홈·마이룸과 같은 포인트 요약을 쓴다
  const pointBalance = usePointSummary().data?.pointBalance ?? null;
  // 동작 줄이기 설정이면 연출 없이 바로 보여 준다
  const reduceMotion = useReducedMotion();

  const topBarTop = insets.top + layout.screenPaddingTop;
  const storeLinkBottom = insets.bottom + STORE_LINK_MARGIN;
  const shelf = getShelfLayout(width, height, topBarTop + TOP_BAR_HEIGHT + SHELF_GAP);

  // 각자 가장 가까운 가장자리에서 등장 (뒤로가기는 다른 화면과 같은 공통 UI라 연출 없음)
  const lcdEntering = reduceMotion ? undefined : enterFrom('top', topBarTop + TOP_BAR_HEIGHT, UI_POP_SPRING);
  const storeLinkEntering = reduceMotion ? undefined : enterFrom('bottom', storeLinkBottom + STORE_LINK_HEIGHT, UI_POP_SPRING);
  const shelfEntering = reduceMotion ? undefined : enterFrom('right', width, SHELF_SPRING, SHELF_DELAY_MS);

  // 편의점은 스택에 남아 있어 가구점에서 돌아와도 다시 마운트되지 않는다
  // → 가구점에 다녀왔을 때만 key 를 바꿔 연출 요소를 새로 마운트해 입장 연출을 다시 재생
  const [entryKey, setEntryKey] = useState(0);
  const replayOnReturn = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (!replayOnReturn.current) return;
      replayOnReturn.current = false;
      setEntryKey((key) => key + 1);
    }, []),
  );

  const goFurniture = () => {
    replayOnReturn.current = true;
    router.push('/shop/furniture');
  };

  // 이번 계절 간식만, 해금 레벨 순 (1단 Lv.1·5, 2단 Lv.10·15)
  const snacks =
    shop?.items
      .filter((item) => item.category === 'snack' && isVisibleInShop(item, shop.season))
      .sort((a, b) => (a.unlockLevel ?? 0) - (b.unlockLevel ?? 0)) ?? [];

  // 잠긴 간식은 눌러도 시트를 열지 않는다 (스티커로 입고 레벨을 보여 줌)
  const openPurchase = (item: ShopItem) => {
    if (!shop || getLockedLevel(item, shop.accountLevel) !== null) return;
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
      <Image source={BACKGROUND} resizeMode="cover" className="absolute inset-0 h-full w-full" accessibilityIgnoresInvertColors />

      {shop ? (
        // 진열대는 오른쪽에서 (데이터가 늦게 오면 받은 뒤에 등장)
        <Animated.View key={`shelf-${entryKey}`} entering={shelfEntering} pointerEvents="box-none" className="absolute inset-0">
          <SnackShelf layout={shelf} items={snacks} accountLevel={shop.accountLevel} season={shop.season} onPressItem={openPurchase} />
        </Animated.View>
      ) : (
        <View className="absolute inset-0 items-center justify-center gap-3">
          {shopQuery.isError ? (
            <>
              <Text className="font-noto-bold text-14 text-ink">편의점 문을 열지 못했어요</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => void shopQuery.refetch()}
                className="h-11 justify-center rounded-full bg-cvs-blue px-5 active:opacity-80"
              >
                <Text className="font-noto-bold text-14 text-on-primary">다시 시도</Text>
              </Pressable>
            </>
          ) : (
            <ActivityIndicator color={colors['cvs-blue']} />
          )}
        </View>
      )}

      {/* 위쪽 줄: 뒤로가기 / 계산대 LCD */}
      <View
        pointerEvents="box-none"
        className="absolute inset-x-0 flex-row items-center px-4"
        // 상태바 인셋은 기기마다 달라 className 으로 줄 수 없음 (ScreenContainer 와 같은 계산)
        style={{ top: topBarTop, height: TOP_BAR_HEIGHT }}
      >
        <RoundIconButton icon="chevron-back" accessibilityLabel="뒤로가기" onPress={() => goBack('/my')} />
        <View className="flex-1" />
        {/* 계산대 LCD 는 위에서 */}
        <Animated.View key={`lcd-${entryKey}`} entering={lcdEntering}>
          <PointDisplay points={pointBalance} onPress={() => router.push('/points')} />
        </Animated.View>
      </View>

      {/* 오른쪽 아래: 가구점으로 (가구점에서는 왼쪽 아래 "편의점으로"로 돌아온다). 아래에서 등장 */}
      <Animated.View
        key={`store-link-${entryKey}`}
        entering={storeLinkEntering}
        className="absolute right-4"
        // 아래 인셋에 맞춘 위치 (런타임 계산 값)
        style={{ bottom: storeLinkBottom, height: STORE_LINK_HEIGHT }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="가구점으로 가기"
          onPress={goFurniture}
          className="h-full flex-row items-center gap-1 rounded-lg bg-cvs-blue pl-4 pr-3 active:opacity-80 ios:shadow-card android:elevation-card"
        >
          <Text className="font-noto-bold text-14 text-on-primary">가구점으로</Text>
          <Ionicons name="chevron-forward" size={18} color={colors['on-primary']} />
        </Pressable>
      </Animated.View>

      {shop && pointBalance !== null && (
        <ReceiptSheet
          item={purchase?.item ?? null}
          step={purchase?.step ?? 'confirm'}
          tone="convenience"
          storeLabel={`마음 편의점 · ${SEASON_LABEL[shop.season]} 간식 코너`}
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
