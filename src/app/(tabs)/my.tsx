import { router } from 'expo-router';

import FullBleedContainer from '@/components/layout/FullBleedContainer';
import CareActionRow from '@/components/myroom/CareActionRow';
import CareSheet from '@/components/myroom/CareSheet';
import InventoryPanel from '@/components/myroom/InventoryPanel';
import RoomStage from '@/components/myroom/RoomStage';
import RoomTopOverlay from '@/components/myroom/RoomTopOverlay';
import { useRoomSheet } from '@/hooks/useRoomSheet';
import { mockCharacter } from '@/mocks/character';
import {
  BOOK_ICON_SOURCE,
  careActions,
  inventoryItems,
  roomPoints,
  SHOP_ICON_SOURCE,
  type CareActionId,
} from '@/mocks/myroom';

// 화면-14 마이룸
// 레이어 순서(아래 → 위): 방 장면 → 상단 오버레이 → 하단 시트 → 탭바((tabs)/_layout.tsx)
export default function My() {
  const { isInventoryOpen, sheetHeight, stageOffset, onSheetContentLayout, toggleInventory, closeInventory } =
    useRoomSheet();

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  const onPressCareAction = (id: CareActionId) => {
    // TODO: 간식주기 / 씻기기 / 놀아주기 로직
    void id;
  };

  const onPressItem = (id: string) => {
    // TODO: 아이템 사용 로직
    void id;
  };

  return (
    <FullBleedContainer>
      <RoomStage mascotName={mockCharacter.name} character={mockCharacter} offsetY={stageOffset} />

      <RoomTopOverlay
        points={roomPoints}
        mascot={mockCharacter}
        shopIconSource={SHOP_ICON_SOURCE}
        bookIconSource={BOOK_ICON_SOURCE}
        onPressBack={goBack}
        // TODO: 상점 / 도감 화면 연결
      />

      <CareSheet height={sheetHeight} onContentLayout={onSheetContentLayout}>
        <CareActionRow
          actions={careActions}
          isInventoryOpen={isInventoryOpen}
          onPressAction={onPressCareAction}
          onPressBag={toggleInventory}
        />
        {isInventoryOpen && <InventoryPanel items={inventoryItems} onClose={closeInventory} onPressItem={onPressItem} />}
      </CareSheet>
    </FullBleedContainer>
  );
}
