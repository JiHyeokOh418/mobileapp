import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Dimensions, PanResponder, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { CharacterLayerParams } from '@/components/character/characterAssets';
import { DEFAULT_CHARACTER_LAYERS, DEFAULT_CHARACTER_NAME } from '@/components/character/characterProfile';
import { getFurnitureKey } from '@/components/item/itemAssets';
import FullBleedContainer from '@/components/layout/FullBleedContainer';
import {
  boxesOverlap,
  clampToFloor,
  getCenteredPlacement,
  getFootprintBox,
  MASCOT_FLOOR_BOX,
  type FurnitureKey,
  type FurniturePlacement,
} from '@/components/myroom/furnitureAssets';
import RoomStage from '@/components/myroom/RoomStage';
import { useCharacter } from '@/hooks/useCharacter';
import {
  getPlacementErrorMessage,
  toFurniturePlacements,
  usePlaceFurnitureMutation,
  usePlacementsQuery,
} from '@/hooks/usePlacement';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

const { floorHeight, sheetClosedHeight } = layout.room;

const goBack = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/my');
};

// 가구 배치 화면 (가방 → 가구 → "가구 배치하기"). 방 장면과 나가기·저장 버튼만 둔다.
// 마이룸은 탭바 위에서 끝나므로, 탭바 높이만큼 바닥 아래를 더 비워서 바닥이 마이룸과 같은 자리에 오게 한다.
export default function FurniturePlace() {
  const { itemId: itemIdParam } = useLocalSearchParams<{ itemId?: string }>();
  const itemId = Number(itemIdParam);
  const furnitureKey = getFurnitureKey(itemId);
  const insets = useSafeAreaInsets();
  const bottomReserved = sheetClosedHeight + layout.tabBarHeight + insets.bottom;
  const character = useCharacter().data ?? null;
  const placementsQuery = usePlacementsQuery();
  const placements = placementsQuery.data?.placements;

  if (!furnitureKey || !placements) {
    return (
      <FullBleedContainer>
        <View className="flex-1 items-center justify-center gap-3 bg-room-wall px-4">
          {placementsQuery.isPending && furnitureKey ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              <Text className="font-noto text-14 text-ink-sub">
                {furnitureKey ? '방 정보를 불러오지 못했어요' : '놓을 수 없는 가구예요'}
              </Text>
              <View className="flex-row gap-2">
                <ActionButton label="나가기" variant="secondary" onPress={goBack} />
                {furnitureKey && (
                  <ActionButton label="다시 시도" variant="primary" onPress={() => void placementsQuery.refetch()} />
                )}
              </View>
            </>
          )}
        </View>
      </FullBleedContainer>
    );
  }

  // 이미 놓은 가구는 지금 자리에서, 처음이면 바닥 한가운데에서 시작한다
  const current = placements.find((placement) => placement.itemId === itemId);
  const others = toFurniturePlacements(placements.filter((placement) => placement.itemId !== itemId));

  return (
    <PlacementEditor
      itemId={itemId}
      furnitureKey={furnitureKey}
      initial={current ? clampToFloor(furnitureKey, current.x, current.y) : getCenteredPlacement(furnitureKey)}
      others={others}
      mascotName={character?.name ?? DEFAULT_CHARACTER_NAME}
      character={character ?? DEFAULT_CHARACTER_LAYERS}
      bottomReserved={bottomReserved}
      bottomInset={insets.bottom}
    />
  );
}

interface PlacementEditorProps {
  itemId: number;
  furnitureKey: FurnitureKey;
  initial: FurniturePlacement;
  /** 이미 놓인 다른 가구 */
  others: FurniturePlacement[];
  mascotName: string;
  character: CharacterLayerParams;
  bottomReserved: number;
  bottomInset: number;
}

/** 배치 데이터를 불러온 뒤에만 그려서, 첫 위치를 useState 초기값으로 잡는다 */
function PlacementEditor({
  itemId,
  furnitureKey,
  initial,
  others,
  mascotName,
  character,
  bottomReserved,
  bottomInset,
}: PlacementEditorProps) {
  const [placement, setPlacement] = useState(initial);
  const placeMutation = usePlaceFurnitureMutation();

  // 드래그: 직전 이동량과의 차이만큼 옮기고 바닥 안으로 붙잡는다 (바닥 끝에 닿았다가 돌아오면 바로 따라온다)
  // PanResponder 는 한 번만 만들기 때문에, 바닥 폭(= 화면 폭)은 움직일 때마다 Dimensions 에서 읽는다
  const [panResponder] = useState(() => {
    const last = { dx: 0, dy: 0 };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        last.dx = 0;
        last.dy = 0;
      },
      onPanResponderMove: (_, gesture) => {
        const moveX = (gesture.dx - last.dx) / Dimensions.get('window').width;
        const moveY = (gesture.dy - last.dy) / floorHeight;
        last.dx = gesture.dx;
        last.dy = gesture.dy;
        setPlacement((prev) => clampToFloor(furnitureKey, prev.x + moveX, prev.y + moveY));
      },
    });
  });

  const box = getFootprintBox(placement);
  const blocked = [MASCOT_FLOOR_BOX, ...others.map(getFootprintBox)].some((other) => boxesOverlap(box, other));

  const save = () => {
    if (blocked) return;
    placeMutation.mutate({ itemId, x: placement.x, y: placement.y }, { onSuccess: goBack });
  };

  return (
    <FullBleedContainer>
      <RoomStage
        mascotName={mascotName}
        character={character}
        furnitures={others}
        bottomReserved={bottomReserved}
        editing={{ placement, blocked, panHandlers: panResponder.panHandlers }}
      />

      <View
        className="absolute inset-x-0 bottom-0 px-4"
        // 하단 인셋은 기기마다 달라 className 으로 줄 수 없음
        style={{ paddingBottom: bottomInset + 16 }}
      >
        {placeMutation.isError && (
          <Text className="mb-3 text-center font-noto text-13 text-danger" accessibilityLiveRegion="polite">
            {getPlacementErrorMessage(placeMutation.error)}
          </Text>
        )}
        <View className="flex-row gap-4">
          <ActionButton label="나가기" variant="secondary" onPress={goBack} disabled={placeMutation.isPending} />
          <ActionButton
            label="저장"
            variant="primary"
            onPress={save}
            disabled={blocked}
            loading={placeMutation.isPending}
          />
        </View>
      </View>
    </FullBleedContainer>
  );
}

function ActionButton({
  label,
  onPress,
  variant,
  disabled = false,
  loading = false,
}: {
  label: string;
  onPress: () => void;
  variant: 'primary' | 'secondary';
  disabled?: boolean;
  loading?: boolean;
}) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      onPress={onPress}
      disabled={disabled || loading}
      className={cn(
        'h-[48px] flex-1 items-center justify-center rounded-card border px-6',
        primary ? 'border-accent-blue bg-primary active:opacity-80' : 'border-divider bg-surface active:opacity-70',
        disabled && 'opacity-40',
      )}
    >
      {loading ? (
        <ActivityIndicator color={colors['on-primary']} />
      ) : (
        <Text className={cn('font-noto-bold text-14', primary ? 'text-on-primary' : 'text-ink')}>{label}</Text>
      )}
    </Pressable>
  );
}
