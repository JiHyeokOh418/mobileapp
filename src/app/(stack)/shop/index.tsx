import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, useWindowDimensions, View } from 'react-native';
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

  const topBarTop = insets.top + layout.screenPaddingTop;
  const shelf = getShelfLayout(width, height, topBarTop + TOP_BAR_HEIGHT + SHELF_GAP);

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
        <SnackShelf layout={shelf} items={snacks} accountLevel={shop.accountLevel} season={shop.season} onPressItem={openPurchase} />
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
        <PointDisplay points={pointBalance} onPress={() => router.push('/points')} />
      </View>

      {/* 오른쪽 아래: 가구점으로 (가구점에서는 왼쪽 아래 "편의점으로"로 돌아온다) */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="가구점으로 가기"
        onPress={() => router.push('/shop/furniture')}
        className="absolute right-4 flex-row items-center gap-1 rounded-lg bg-cvs-blue pl-4 pr-3 active:opacity-80 ios:shadow-card android:elevation-card"
        // 아래 인셋에 맞춘 위치 (런타임 계산 값)
        style={{ bottom: insets.bottom + STORE_LINK_MARGIN, height: STORE_LINK_HEIGHT }}
      >
        <Text className="font-noto-bold text-14 text-on-primary">가구점으로</Text>
        <Ionicons name="chevron-forward" size={18} color={colors['on-primary']} />
      </Pressable>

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
