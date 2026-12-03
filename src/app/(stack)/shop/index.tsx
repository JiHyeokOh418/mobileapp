import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import type { ShopItem } from '@/apis/shop.api';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import IconSlot from '@/components/shop/IconSlot';
import PointBalanceCard from '@/components/shop/PointBalanceCard';
import PurchaseSheet, { type PurchaseStep } from '@/components/shop/PurchaseSheet';
import ShopCategoryTabs from '@/components/shop/ShopCategoryTabs';
import ShopItemCard from '@/components/shop/ShopItemCard';
import { isVisibleInShop, SEASON_LABEL, type ShopTab } from '@/components/shop/shopItemView';
import { usePointSummary } from '@/hooks/usePoints';
import { usePurchaseMutation, useShopQuery } from '@/hooks/useShop';
import { colors } from '@/theme';

const COLUMNS = 2;

/** 2개씩 행으로 나눈다. 마지막 행이 모자라면 빈 칸(null)으로 채워 칸 너비를 유지한다 */
function toRows(items: ShopItem[]): (ShopItem | null)[][] {
  const rows: (ShopItem | null)[][] = [];
  for (let i = 0; i < items.length; i += COLUMNS) {
    const row: (ShopItem | null)[] = items.slice(i, i + COLUMNS);
    while (row.length < COLUMNS) row.push(null);
    rows.push(row);
  }
  return rows;
}

// 화면 포인트샵 (마이룸 상점 버튼에서 진입). 시안: design/PointShop/*.png
// 상품 수가 계절별 몇 개뿐이라 FlatList 대신 행 단위 map (ScreenContainer 의 ScrollView 안에 중첩 가상화 목록을 두지 않기 위해)
export default function Shop() {
  const [tab, setTab] = useState<ShopTab>('snack');
  const [purchase, setPurchase] = useState<{ item: ShopItem; step: PurchaseStep } | null>(null);
  const shopQuery = useShopQuery();
  const purchaseMutation = usePurchaseMutation();
  const shop = shopQuery.data;
  // 보유 포인트는 홈·마이룸과 같은 포인트 요약을 쓴다
  const pointBalance = usePointSummary().data?.pointBalance ?? null;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/my');
  };

  const openPurchase = (item: ShopItem) => {
    purchaseMutation.reset();
    setPurchase({ item, step: 'confirm' });
  };

  const closePurchase = () => setPurchase(null);

  const confirmPurchase = (quantity: number) => {
    if (!purchase) return;
    purchaseMutation.mutate(
      { itemId: purchase.item.itemId, quantity },
      { onSuccess: () => setPurchase((prev) => prev && { ...prev, step: 'complete' }) },
    );
  };

  const goMyRoom = () => {
    setPurchase(null);
    // 스택에서 마이룸 탭까지 되돌아가면서 가방을 연다 (없으면 현재 화면을 교체)
    router.dismissTo({ pathname: '/my', params: { bag: 'open' } });
  };

  // 아이템 전체가 오므로 기본 아이템·다른 계절 상품은 빼고, 레벨 미달 상품은 카드에서 잠김 처리
  const items = shop?.items.filter((item) => item.category === tab && isVisibleInShop(item, shop.season)) ?? [];

  return (
    <ScreenContainer>
      <TitleBar title="포인트샵" onPressBack={goBack} />

      <View className="mt-3">
        <PointBalanceCard points={pointBalance} onPressHistory={() => router.push('/points')} />
      </View>

      <View className="mt-6">
        <ShopCategoryTabs value={tab} onChange={setTab} />
      </View>

      <View className="mt-6">
        <Text className="font-noto-bold text-18 text-ink" accessibilityRole="header">
          {tab === 'snack' ? `이번 계절 간식 · ${shop ? SEASON_LABEL[shop.season] : ''}` : '방 꾸미기 가구'}
        </Text>
        <Text className="font-noto text-12 text-ink-sub">
          {tab === 'snack' ? '계절이 바뀌면 새 간식이 나와요' : '가구는 하나씩만 가질 수 있어요'}
        </Text>
      </View>

      <View className="mt-4 gap-4">
        {shopQuery.isPending ? (
          <View className="h-40 items-center justify-center">
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : shopQuery.isError || !shop ? (
          <View className="h-40 items-center justify-center gap-3">
            <Text className="font-noto text-14 text-ink-sub">상점을 불러오지 못했어요</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void shopQuery.refetch()}
              className="h-9 justify-center rounded-full border border-divider bg-surface px-4 active:opacity-70"
            >
              <Text className="font-noto-bold text-13 text-accent-blue">다시 시도</Text>
            </Pressable>
          </View>
        ) : (
          toRows(items).map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row gap-4">
              {row.map((item, colIndex) =>
                item ? (
                  <ShopItemCard key={item.itemId} item={item} accountLevel={shop.accountLevel} onPress={openPurchase} />
                ) : (
                  <View key={`empty-${colIndex}`} className="flex-1" />
                ),
              )}
            </View>
          ))
        )}
      </View>

      <View className="mt-6 h-11 flex-row items-center gap-2.5 rounded-card border border-line bg-surface px-4">
        <IconSlot className="h-4 w-4" />
        <Text className="flex-1 font-noto text-12 text-ink-sub">꾸미기와 소품은 레벨이 오르면 하나씩 열려요</Text>
      </View>

      {shop && pointBalance !== null && (
        <PurchaseSheet
          item={purchase?.item ?? null}
          step={purchase?.step ?? 'confirm'}
          season={shop.season}
          pointBalance={pointBalance}
          isPurchasing={purchaseMutation.isPending}
          errorMessage={purchaseMutation.isError ? '구매하지 못했어요. 잠시 후 다시 시도해 주세요.' : null}
          onClose={closePurchase}
          onConfirm={confirmPurchase}
          onGoMyRoom={goMyRoom}
        />
      )}
    </ScreenContainer>
  );
}
