import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Dimensions, PanResponder, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { CharacterLayerParams } from '@/components/character/characterAssets';
import { DEFAULT_CHARACTER_NAME } from '@/components/character/characterProfile';
import { getFurnitureKey } from '@/components/item/itemAssets';
import FullBleedContainer from '@/components/layout/FullBleedContainer';
import {
  boxesOverlap,
  clampBoxToFloor,
  FURNITURE_SPECS,
  getCenteredMascotPosition,
  getCenteredPlacement,
  getFootprintBox,
  getMascotFloorBox,
  MASCOT_FOOTPRINT,
  type FloorBox,
  type FloorPoint,
  type FurnitureKey,
  type FurniturePlacement,
} from '@/components/myroom/furnitureAssets';
import RoomStage, { type EditingTarget } from '@/components/myroom/RoomStage';
import { useRoomBottomInset } from '@/components/myroom/RoomBottomStrip';
import { useCharacter } from '@/hooks/useCharacter';
import {
  getPlacementErrorMessage,
  toFurniturePlacements,
  useMoveCharacterMutation,
  usePlaceFurnitureMutation,
  usePlacementsQuery,
} from '@/hooks/usePlacement';
import { goBack } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

const { floorHeight, sheetClosedHeight } = layout.room;

const MASCOT_MOVE_ERROR_FALLBACK = '옮기지 못했어요. 잠시 후 다시 시도해 주세요.';

/** 옮기는 대상: 가구(아이템 id + 에셋 키) 또는 마음이 */
type Subject = { kind: 'furniture'; itemId: number; key: FurnitureKey } | { kind: 'mascot' };

// 배치 화면. 방 장면과 나가기·저장 버튼만 둔다.
// - 가구: `/furniture-place?itemId=` (가방의 [가구 배치하기] 또는 마이룸에서 가구 선택 → 초록 버튼)
// - 마음이: `/furniture-place?target=mascot` (마이룸에서 마음이 선택 → 초록 버튼)
// 마이룸은 맨 아래 홈 표시줄 자리 위에서 끝나므로, 그 높이만큼 바닥 아래를 더 비워서 바닥이 마이룸과 같은 자리에 오게 한다.
export default function FurniturePlace() {
  const { itemId: itemIdParam, target } = useLocalSearchParams<{ itemId?: string; target?: string }>();
  const itemId = Number(itemIdParam);
  const furnitureKey = getFurnitureKey(itemId);
  const subject: Subject | null =
    target === 'mascot' ? { kind: 'mascot' } : furnitureKey ? { kind: 'furniture', itemId, key: furnitureKey } : null;
  const insets = useSafeAreaInsets();
  const bottomReserved = sheetClosedHeight + useRoomBottomInset();
  const characterQuery = useCharacter();
  const character = characterQuery.data;
  const placementsQuery = usePlacementsQuery();
  const placements = placementsQuery.data?.placements;

  // 겹침 판정에 가구 배치와 마음이 위치가 모두 필요하다
  if (!subject || !placements || !character) {
    const isLoading = placementsQuery.isPending || characterQuery.isPending;
    return (
      <FullBleedContainer>
        <View className="flex-1 items-center justify-center gap-3 bg-room-wall px-4">
          {subject && isLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              <Text className="font-noto text-14 text-ink-sub">
                {subject ? '방 정보를 불러오지 못했어요' : '놓을 수 없는 가구예요'}
              </Text>
              <View className="flex-row gap-2">
                <ActionButton label="나가기" variant="secondary" onPress={() => goBack('/my')} />
                {subject && (
                  <ActionButton
                    label="다시 시도"
                    variant="primary"
                    onPress={() => {
                      void placementsQuery.refetch();
                      void characterQuery.refetch();
                    }}
                  />
                )}
              </View>
            </>
          )}
        </View>
      </FullBleedContainer>
    );
  }

  const mascotPosition = character.position;
  const common = {
    mascotName: character.name || DEFAULT_CHARACTER_NAME,
    character,
    mascotPosition,
    bottomReserved,
    bottomInset: insets.bottom,
  };

  if (subject.kind === 'mascot') {
    // 마음이: 가구 전부가 장애물. 처음 옮기면 바닥 한가운데에서 시작
    const furnitures = toFurniturePlacements(placements);
    const start = mascotPosition ?? getCenteredMascotPosition();
    return (
      <PlacementEditor
        {...common}
        subject={subject}
        size={{ w: MASCOT_FOOTPRINT, h: MASCOT_FOOTPRINT }}
        initial={clampBoxToFloor(start.x, start.y, MASCOT_FOOTPRINT, MASCOT_FOOTPRINT)}
        obstacles={furnitures.map(getFootprintBox)}
        furnitures={furnitures}
      />
    );
  }

  // 가구: 다른 가구 + 마음이가 장애물. 이미 놓은 가구는 지금 자리에서, 처음이면 바닥 한가운데에서 시작
  const spec = FURNITURE_SPECS[subject.key];
  const current = placements.find((placement) => placement.itemId === subject.itemId);
  const others = toFurniturePlacements(placements.filter((placement) => placement.itemId !== subject.itemId));
  return (
    <PlacementEditor
      {...common}
      subject={subject}
      size={{ w: spec.footprintW, h: spec.footprintH }}
      initial={
        current
          ? clampBoxToFloor(current.x, current.y, spec.footprintW, spec.footprintH)
          : getCenteredPlacement(subject.key)
      }
      obstacles={[getMascotFloorBox(mascotPosition), ...others.map(getFootprintBox)]}
      furnitures={others}
    />
  );
}

interface PlacementEditorProps {
  subject: Subject;
  /** 대상의 바닥 판정 상자 크기 */
  size: { w: number; h: number };
  initial: FloorPoint;
  /** 겹치면 안 되는 상자들 */
  obstacles: FloorBox[];
  /** 함께 그릴 가구 (옮기는 가구는 뺀 나머지) */
  furnitures: FurniturePlacement[];
  /** 서버에 저장된 마음이 위치 (마음이를 옮길 때는 편집 위치가 우선) */
  mascotPosition: FloorPoint | null;
  mascotName: string;
  character: CharacterLayerParams;
  bottomReserved: number;
  bottomInset: number;
}

/** 배치 데이터를 불러온 뒤에만 그려서, 첫 위치를 useState 초기값으로 잡는다 */
function PlacementEditor({
  subject,
  size,
  initial,
  obstacles,
  furnitures,
  mascotPosition,
  mascotName,
  character,
  bottomReserved,
  bottomInset,
}: PlacementEditorProps) {
  const [position, setPosition] = useState(initial);
  const placeMutation = usePlaceFurnitureMutation();
  const moveMutation = useMoveCharacterMutation();
  const mutation = subject.kind === 'furniture' ? placeMutation : moveMutation;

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
        setPosition((prev) => clampBoxToFloor(prev.x + moveX, prev.y + moveY, size.w, size.h));
      },
    });
  });

  const box: FloorBox = { ...position, ...size };
  const blocked = obstacles.some((other) => boxesOverlap(box, other));
  const target: EditingTarget =
    subject.kind === 'furniture'
      ? { kind: 'furniture', placement: { key: subject.key, ...position } }
      : { kind: 'mascot', position };

  const save = () => {
    if (blocked) return;
    if (subject.kind === 'furniture') {
      placeMutation.mutate({ itemId: subject.itemId, ...position }, { onSuccess: () => goBack('/my') });
    } else {
      moveMutation.mutate(position, { onSuccess: () => goBack('/my') });
    }
  };

  return (
    <FullBleedContainer>
      <RoomStage
        mascotName={mascotName}
        character={character}
        mascotPosition={mascotPosition}
        furnitures={furnitures}
        bottomReserved={bottomReserved}
        editing={{ target, blocked, panHandlers: panResponder.panHandlers }}
      />

      <View
        className="absolute inset-x-0 bottom-0 px-4"
        // 하단 인셋은 기기마다 달라 className 으로 줄 수 없음
        style={{ paddingBottom: bottomInset + 16 }}
      >
        {mutation.isError && (
          <Text className="mb-3 text-center font-noto text-13 text-danger" accessibilityLiveRegion="polite">
            {subject.kind === 'mascot'
              ? getPlacementErrorMessage(mutation.error, MASCOT_MOVE_ERROR_FALLBACK)
              : getPlacementErrorMessage(mutation.error)}
          </Text>
        )}
        <View className="flex-row gap-4">
          <ActionButton label="나가기" variant="secondary" onPress={() => goBack('/my')} disabled={mutation.isPending} />
          <ActionButton
            label="저장"
            variant="primary"
            onPress={save}
            disabled={blocked}
            loading={mutation.isPending}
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
