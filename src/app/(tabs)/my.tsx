import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';

import type { BagItem } from '@/apis/bag.api';
import type { InteractionResponse } from '@/apis/interaction.api';
import { DEFAULT_CHARACTER_LAYERS, DEFAULT_CHARACTER_NAME } from '@/components/character/characterProfile';
import { BASIC_ITEM_IDS, isBasicItem } from '@/components/item/itemAssets';
import FullBleedContainer from '@/components/layout/FullBleedContainer';
import CareActionRow from '@/components/myroom/CareActionRow';
import CareSheet from '@/components/myroom/CareSheet';
import InventoryPanel from '@/components/myroom/InventoryPanel';
import ItemUseSheet, { type ItemUseStep } from '@/components/myroom/ItemUseSheet';
import RoomStage from '@/components/myroom/RoomStage';
import RoomTopOverlay from '@/components/myroom/RoomTopOverlay';
import { useBagQuery } from '@/hooks/useBag';
import { useCharacter } from '@/hooks/useCharacter';
import { getItemUseErrorMessage, useItemUseMutation } from '@/hooks/useInteraction';
import { usePointSummary } from '@/hooks/usePoints';
import { useRoomSheet } from '@/hooks/useRoomSheet';
import {
  BOOK_ICON_SOURCE,
  careActions,
  SHOP_ICON_SOURCE,
  type CareActionId,
} from '@/mocks/myroom';

interface ItemUseTarget {
  item: BagItem;
  step: ItemUseStep;
  result: InteractionResponse | null;
  levelBefore: number | null;
}

// 화면-14 마이룸
// 레이어 순서(아래 → 위): 방 장면 → 상단 오버레이 → 하단 시트 → 탭바((tabs)/_layout.tsx)
export default function My() {
  const {
    isInventoryOpen,
    isSheetMeasured,
    sheetTranslateY,
    stageOffset,
    onSheetContentLayout,
    toggleInventory,
    closeInventory,
    openInventory,
  } = useRoomSheet();
  const pointBalance = usePointSummary().data?.pointBalance ?? null;
  // 불러오기 전에는 기본 모습만 그리고, 정보 카드는 숨긴다
  const character = useCharacter().data ?? null;
  const allBagItems = useBagQuery().data?.items ?? [];
  // 기본 씻기기·먹이기(id 1, 2)와 다 쓴(0개) 아이템은 가방에 표시하지 않는다
  const bagItems = allBagItems.filter((item) => !isBasicItem(item.itemId) && item.quantity > 0);
  const itemUse = useItemUseMutation();
  const [useTarget, setUseTarget] = useState<ItemUseTarget | null>(null);
  // 상점 구매 완료 → "마이룸에서 주기/꾸미기" 로 오면 bag=open
  const { bag } = useLocalSearchParams<{ bag?: string }>();

  useEffect(() => {
    if (bag !== 'open') return;
    openInventory();
    // 한 번만 열고 지워서, 다음에 탭으로 들어올 때는 닫힌 상태로 시작한다
    router.setParams({ bag: undefined });
  }, [bag, openInventory]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  /** 아이템 사용 요청. 성공하면 결과 단계로 시트를 연다 (가방·캐릭터 갱신은 훅에서) */
  const requestItemUse = (item: BagItem, onError?: (message: string) => void) => {
    const levelBefore = character?.level ?? null;
    itemUse.mutate(
      { itemId: item.itemId },
      {
        onSuccess: (result) => setUseTarget({ item, step: 'complete', result, levelBefore }),
        onError: (error) => onError?.(getItemUseErrorMessage(error)),
      },
    );
  };

  // 간식주기·씻기기는 기본 아이템(id 2, 1)을 확인 없이 바로 사용하고, 실패하면 안내만 띄운다
  const onPressCareAction = (id: CareActionId) => {
    if (id === 'play') {
      // TODO: 놀아주기 (POST /myroom/interactions/play)
      return;
    }
    if (itemUse.isPending) return;
    const itemId = id === 'snack' ? BASIC_ITEM_IDS.feed : BASIC_ITEM_IDS.wash;
    const label = careActions.find((action) => action.id === id)?.label ?? '';
    // 가방 응답에 기본 아이템 정보가 있으면 쓰고, 아직 못 불러왔으면 버튼 정보로 대신한다
    const item: BagItem = allBagItems.find((bagItem) => bagItem.itemId === itemId) ?? {
      itemId,
      name: label,
      category: id === 'snack' ? 'snack' : 'care',
      quantity: 0,
      placed: false,
    };
    requestItemUse(item, (message) => Alert.alert(label, message));
  };

  // 가방 아이템은 상세 + 사용하기 시트를 먼저 연다
  const onPressItem = (itemId: number) => {
    const item = bagItems.find((bagItem) => bagItem.itemId === itemId);
    if (!item) return;
    itemUse.reset();
    setUseTarget({ item, step: 'confirm', result: null, levelBefore: null });
  };

  const closeUseSheet = () => {
    setUseTarget(null);
    itemUse.reset();
  };

  return (
    <FullBleedContainer>
      <RoomStage
        mascotName={character?.name ?? DEFAULT_CHARACTER_NAME}
        character={character ?? DEFAULT_CHARACTER_LAYERS}
        offsetY={stageOffset}
      />

      <RoomTopOverlay
        points={pointBalance}
        mascot={character}
        shopIconSource={SHOP_ICON_SOURCE}
        bookIconSource={BOOK_ICON_SOURCE}
        onPressBack={goBack}
        onPressShop={() => router.push('/shop')}
        // TODO: 도감 화면 연결
      />

      <CareSheet translateY={sheetTranslateY} visible={isSheetMeasured} onContentLayout={onSheetContentLayout}>
        <CareActionRow
          actions={careActions}
          isInventoryOpen={isInventoryOpen}
          onPressAction={onPressCareAction}
          onPressBag={toggleInventory}
        />
        {/* 가방 패널은 항상 그려 두고(높이 측정·애니메이션용), 닫혀 있을 때는 화면 밖이라 스크린리더에서 숨긴다 */}
        <View
          accessibilityElementsHidden={!isInventoryOpen}
          importantForAccessibility={isInventoryOpen ? 'auto' : 'no-hide-descendants'}
        >
          <InventoryPanel items={bagItems} onClose={closeInventory} onPressItem={onPressItem} />
        </View>
      </CareSheet>

      <ItemUseSheet
        item={useTarget?.item ?? null}
        step={useTarget?.step ?? 'confirm'}
        result={useTarget?.result ?? null}
        levelBefore={useTarget?.levelBefore ?? null}
        character={character}
        isUsing={itemUse.isPending}
        errorMessage={useTarget?.step === 'confirm' && itemUse.isError ? getItemUseErrorMessage(itemUse.error) : null}
        onClose={closeUseSheet}
        onConfirm={() => useTarget && requestItemUse(useTarget.item)}
      />
    </FullBleedContainer>
  );
}
