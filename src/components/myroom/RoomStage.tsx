import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useState, type ComponentProps } from 'react';
import {
  Animated,
  Image,
  Pressable,
  View,
  type GestureResponderHandlers,
  type LayoutChangeEvent,
} from 'react-native';

import type { CharacterLayerParams } from '@/components/character/characterAssets';
import { getPointJumpSource, POINT_JUMP_DURATION_MS } from '@/components/character/characterAnim';
import CharacterFigure from '@/components/character/CharacterFigure';
import CareBurst, { CARE_JUMP_AT_SECONDS, CareMascotMotion, type CareEffect } from '@/components/myroom/CareBurst';
import {
  FURNITURE_SPECS,
  getFootprintBox,
  getFurnitureFrame,
  getMascotFeet,
  getMascotFloorBox,
  type FloorBox,
  type FloorPoint,
  type FurnitureKey,
  type FurniturePlacement,
} from '@/components/myroom/furnitureAssets';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

const {
  floorHeight,
  mascotWidth,
  mascotHeight,
  mascotShadowWidth,
  mascotShadowHeight,
  sheetClosedHeight,
  careDockHeight,
} = layout.room;

/**
 * 나무판 위 투명한 자리 (돌봄 타일이 튀어나오는 곳) + 나무판 위 둥근 모서리(22) 뒤.
 * 여기도 배경 바닥이 보여야 한다
 */
const CARE_OVERHANG = sheetClosedHeight - careDockHeight + 24;

/** 판정 상자가 너무 얇으면(깊이 0.015 = 4.5dp) 보이지 않으므로 그릴 때만 최소 높이를 둔다 */
const MIN_HITBOX_HEIGHT = 6;

/** 선택 버튼: 44dp 원형, 버튼 사이 12dp, 대상과 10dp 띄움, 화면 가장자리에서 8dp 안쪽 */
const ACTION_SIZE = 44;
const ACTION_GAP = 12;
const ACTION_OFFSET = 10;
const ACTION_EDGE = 8;

/**
 * 돌봄 연출 출발점: 아래 돌봄 칸 4개의 가운데 (CareActionRow 의 좌우 여백 14·칸 사이 10 기준).
 * 칸 가운데 높이는 보이는 바닥 아래 50 (닫힌 시트의 투명 자리 40 + 칸이 위로 튀어나온 만큼)
 */
const CARE_ROW_PADDING = 14;
const CARE_ROW_GAP = 10;
const CARE_TILE_BELOW_FLOOR = 50;

/** 실내 배경 (design/마이룸_최종/배경/배경_실내.png, 1560×2000) */
const BACKGROUND_SOURCE = require('@/assets/images/myroom/bg-indoor.jpg');
const BACKGROUND_ASPECT = 1560 / 2000;
/** 배경 그림에서 벽과 바닥이 만나는 선의 위치 (위에서부터 높이 비율, y=1080) */
const BACKGROUND_FLOOR_TOP_RATIO = 1080 / 2000;

/**
 * 배경 그림의 바닥선을 화면의 바닥선(floorTop)에 맞추는 크기·위치.
 * 그림의 바닥이 보이는 바닥(floorHeight)을, 그림의 벽이 위쪽 공간을, 그림 폭이 화면 폭을 모두 덮는 가장 작은 크기로 키우고
 * 좌우는 가운데 정렬로 잘라낸다. 보이는 바닥 아래는 항상 시트가 덮고 있어서(시트가 열리면 장면과 같이 올라간다) 덮지 않아도 된다.
 */
function getBackgroundFrame(stageWidth: number, floorTop: number) {
  const height = Math.max(
    floorHeight / (1 - BACKGROUND_FLOOR_TOP_RATIO),
    (floorHeight + CARE_OVERHANG) / (1 - BACKGROUND_FLOOR_TOP_RATIO),
    floorTop / BACKGROUND_FLOOR_TOP_RATIO,
    stageWidth / BACKGROUND_ASPECT,
  );
  const width = height * BACKGROUND_ASPECT;
  return {
    top: floorTop - height * BACKGROUND_FLOOR_TOP_RATIO,
    left: (stageWidth - width) / 2,
    width,
    height,
  };
}

/** 마이룸에서 터치로 고른 대상 (가구는 종류마다 1개뿐이라 key 로 구분) */
export type RoomSelection = { kind: 'furniture'; key: FurnitureKey } | { kind: 'mascot' };

/** 배치 화면에서 옮기고 있는 대상 */
export type EditingTarget =
  | { kind: 'furniture'; placement: FurniturePlacement }
  | { kind: 'mascot'; position: FloorPoint };

export interface EditingState {
  target: EditingTarget;
  /** 다른 가구·마음이와 겹치면 true (판정 상자를 빨간색으로) */
  blocked: boolean;
  /** 대상 그림 자리에 붙일 드래그 핸들러 (PanResponder) */
  panHandlers: GestureResponderHandlers;
}

interface RoomStageProps {
  mascotName: string;
  character: CharacterLayerParams;
  /** 마음이 위치 (바닥 상자의 왼쪽 위). 없으면 발끝이 바닥 한가운데 */
  mascotPosition?: FloorPoint | null;
  /** 방에 놓인 가구 (배치 화면에서는 옮기는 가구를 뺀 나머지) */
  furnitures: FurniturePlacement[];
  /** 시트가 열린 만큼 장면을 위로 올리는 값 (useRoomSheet 의 stageOffset). 없으면 고정 */
  offsetY?: Animated.AnimatedNode;
  /**
   * 보이는 바닥 아래에 비워 둘 높이. 기본값은 닫힌 시트 높이(마이룸).
   * 탭바가 없는 배치 화면은 탭바 높이만큼 더 비워서 바닥이 마이룸과 같은 자리에 오게 한다.
   */
  bottomReserved?: number;
  /** 배치 화면: 옮기는 대상 (판정 상자 표시 + 드래그) */
  editing?: EditingState;
  /** 마이룸: 고른 대상. 그 아래에 버튼이 뜬다 */
  selection?: RoomSelection | null;
  /** 마이룸: 가구·마음이를 누르면 그 대상, 빈 곳을 누르면 null. 없으면 터치로 고를 수 없다 */
  onSelect?: (selection: RoomSelection | null) => void;
  /** 초록 버튼 (가구 옮기기 / 마음이 위치 바꾸기) */
  onPressMove?: () => void;
  /** 빨강 버튼 (가구 배치 해제). 마음이는 방에서 뺄 수 없어 버튼이 없다 */
  onPressRemove?: () => void;
  /** 요청 중에는 버튼을 누를 수 없게 */
  actionsDisabled?: boolean;
  /** 마이룸: 돌봄 "짠!" 연출 (있으면 마음이 위에서 재생) */
  careEffect?: CareEffect | null;
  /** 연출이 끝나거나 화면을 눌러 넘겼을 때 */
  onCareEffectDone?: () => void;
}

interface Frame {
  left: number;
  top: number;
  width: number;
  height: number;
  baseCenterX: number;
  baseBottomY: number;
}

type Entity =
  | { kind: 'furniture'; placement: FurniturePlacement; frame: Frame; isEditing: boolean }
  | { kind: 'mascot'; frame: Frame; isEditing: boolean };

function isSelected(entity: Entity, selection: RoomSelection | null | undefined) {
  if (!selection) return false;
  if (entity.kind === 'mascot') return selection.kind === 'mascot';
  return selection.kind === 'furniture' && selection.key === entity.placement.key;
}

/**
 * 방 장면 (벽 + 바닥 + 가구 + 마음이).
 * 실내 배경 그림의 벽(가구 배치 불가)·바닥(가구 배치 가능) 경계선을 floorTop 에 맞춰 깐다.
 * 보이는 바닥은 기기와 상관없이 floorHeight 로 고정하고 닫힌 시트 바로 위에 붙인다. 남는 위쪽 공간은 모두 벽.
 * 가구와 마음이는 바닥 판정 상자의 아래 끝이 앞(아래)일수록 나중에 그려서 앞에 보이게 한다.
 * 좌표가 측정한 화면 높이에 따라 달라지므로 위치·크기는 style 로 전달한다.
 */
export default function RoomStage({
  mascotName,
  character,
  mascotPosition = null,
  furnitures,
  offsetY,
  bottomReserved = sheetClosedHeight,
  editing,
  selection,
  onSelect,
  onPressMove,
  onPressRemove,
  actionsDisabled = false,
  careEffect = null,
  onCareEffectDone,
}: RoomStageProps) {
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  // 놀아주기·가방 아이템 연출: 공·아이템이 닿을 즈음 마음이가 뛰는 그림을 재생한다 (그림이 없으면 CareMascotMotion 이 코드로 통통)
  const canJump = getPointJumpSource(character.level, character.flowerId) !== null;
  const careJumpAt = careEffect ? CARE_JUMP_AT_SECONDS[careEffect.kind] : undefined;
  const careAnimated = careJumpAt !== undefined && canJump;
  const [careJumping, setCareJumping] = useState(false);
  useEffect(() => {
    if (!careAnimated || careJumpAt === undefined) return;
    const start = setTimeout(() => setCareJumping(true), careJumpAt * 1000);
    const stop = setTimeout(() => setCareJumping(false), careJumpAt * 1000 + POINT_JUMP_DURATION_MS);
    return () => {
      clearTimeout(start);
      clearTimeout(stop);
      setCareJumping(false);
    };
  }, [careEffect?.id, careAnimated, careJumpAt]);
  const stageHeight = stageSize.height;

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setStageSize({ width, height });
  };

  const visibleBottom = stageHeight - bottomReserved;
  const floorTop = visibleBottom - floorHeight;
  const floor = { left: 0, top: floorTop, width: stageSize.width, height: floorHeight };
  const toScreenBox = (box: FloorBox) => ({
    left: floor.left + box.x * floor.width,
    top: floorTop + box.y * floorHeight,
    width: box.w * floor.width,
    height: Math.max(box.h * floorHeight, MIN_HITBOX_HEIGHT),
  });

  // 마음이: 배치 화면에서 옮기는 중이면 그 위치, 아니면 서버 위치
  const editingMascot = editing?.target.kind === 'mascot' ? editing.target : null;
  const mascotAt = editingMascot ? editingMascot.position : mascotPosition;
  const feet = getMascotFeet(mascotAt);
  const feetX = floor.left + feet.x * floor.width;
  const feetY = floorTop + feet.y * floorHeight;
  const mascotEntity: Entity = {
    kind: 'mascot',
    isEditing: editingMascot !== null,
    frame: {
      left: feetX - mascotWidth / 2,
      top: feetY - mascotHeight,
      width: mascotWidth,
      height: mascotHeight,
      baseCenterX: feetX,
      baseBottomY: feetY,
    },
  };

  const editingFurniture = editing?.target.kind === 'furniture' ? editing.target.placement : null;
  const entities: Entity[] = [
    ...furnitures.map((placement) => ({ placement, isEditing: false })),
    ...(editingFurniture ? [{ placement: editingFurniture, isEditing: true }] : []),
  ]
    .map(
      ({ placement, isEditing }): Entity => ({
        kind: 'furniture',
        placement,
        isEditing,
        frame: getFurnitureFrame(placement, floor),
      }),
    )
    .concat(mascotEntity)
    .sort((a, b) => a.frame.baseBottomY - b.frame.baseBottomY);

  // 마이룸에서만 터치로 고를 수 있다 (배치 화면은 드래그만)
  const selectable = !editing && onSelect !== undefined;

  const renderEntity = (entity: Entity) => {
    const { frame } = entity;
    const frameStyle = { left: frame.left, top: frame.top, width: frame.width, height: frame.height };
    const content =
      entity.kind === 'furniture' ? (
        <Image
          source={FURNITURE_SPECS[entity.placement.key].image}
          resizeMode="contain"
          className="h-full w-full"
          accessibilityIgnoresInvertColors
        />
      ) : (
        <CareMascotMotion effect={careEffect} canJump={canJump}>
          <CharacterFigure
            {...character}
            // 평소에는 정적 레이어, 돌봄 연출로 뛰는 동안만 움직이는 그림
            animated={careAnimated}
            jumping={careJumping}
            className="h-full w-full"
            accessibilityLabel={`${mascotName} 캐릭터`}
          />
        </CareMascotMotion>
      );
    const key = entity.kind === 'furniture' ? entity.placement.key : 'mascot';

    if (!selectable) {
      return (
        <View key={key} pointerEvents="none" className="absolute" style={frameStyle}>
          {content}
        </View>
      );
    }
    return (
      <Pressable
        key={key}
        accessibilityRole="button"
        accessibilityLabel={entity.kind === 'mascot' ? `${mascotName} 선택` : '가구 선택'}
        accessibilityState={{ selected: isSelected(entity, selection) }}
        onPress={() =>
          onSelect?.(entity.kind === 'mascot' ? { kind: 'mascot' } : { kind: 'furniture', key: entity.placement.key })
        }
        className="absolute"
        style={frameStyle}
      >
        {content}
      </Pressable>
    );
  };

  // 판정 상자: 배치 화면은 옮기는 대상(초록 = 놓을 수 있음, 빨강 = 겹침), 마이룸은 고른 대상(파랑)
  const editingBox = editing
    ? editing.target.kind === 'furniture'
      ? getFootprintBox(editing.target.placement)
      : getMascotFloorBox(editing.target.position)
    : null;
  const selectedEntity = selectable ? entities.find((entity) => isSelected(entity, selection)) : undefined;
  const selectedBox = selectedEntity
    ? selectedEntity.kind === 'furniture'
      ? getFootprintBox(selectedEntity.placement)
      : getMascotFloorBox(mascotPosition)
    : null;

  // 드래그 영역: 그림과 같은 크기의 투명 상자를 장면 맨 위 고정 자리에 둔다.
  // 그림은 앞뒤 정렬에 따라 순서가 바뀌며 다시 만들어지는데, 핸들러를 그림에 붙이면 그때 제스처가 끊긴다 (바닥 가운데서 멈춤)
  const dragFrame = entities.find((entity) => entity.isEditing)?.frame ?? null;

  // 선택 버튼: 대상 바닥 상자 아래 가운데. 아래 공간이 모자라면(시트에 가림) 그림 위로, 좌우는 화면 안으로
  const actions: ActionSpec[] = selectedEntity
    ? selectedEntity.kind === 'mascot'
      ? [{ key: 'move', icon: 'arrow-all', label: '마음이 위치 바꾸기', tone: 'move', onPress: onPressMove }]
      : [
          { key: 'move', icon: 'arrow-all', label: '가구 옮기기', tone: 'move', onPress: onPressMove },
          { key: 'remove', icon: 'tray-arrow-down', label: '가구 가방에 넣기', tone: 'remove', onPress: onPressRemove },
        ]
    : [];
  const actionsWidth = actions.length * ACTION_SIZE + Math.max(actions.length - 1, 0) * ACTION_GAP;
  const actionsPosition = selectedEntity
    ? {
        left: Math.min(
          Math.max(selectedEntity.frame.baseCenterX - actionsWidth / 2, ACTION_EDGE),
          stageSize.width - actionsWidth - ACTION_EDGE,
        ),
        top:
          selectedEntity.frame.baseBottomY + ACTION_OFFSET + ACTION_SIZE <= visibleBottom - ACTION_EDGE
            ? selectedEntity.frame.baseBottomY + ACTION_OFFSET
            : selectedEntity.frame.top - ACTION_OFFSET - ACTION_SIZE,
      }
    : null;

  return (
    <Animated.View
      // 높이 측정 전 첫 프레임에는 벽 색으로 채워 둔다
      className="absolute inset-0 bg-room-wall"
      style={offsetY ? { transform: [{ translateY: offsetY }] } : undefined}
      onLayout={onLayout}
    >
      {stageHeight > 0 && (
        <>
          {/* 그림 아래쪽 바깥(시트 뒤)은 바닥 색으로 채워 둔다 */}
          <View
            pointerEvents="none"
            className="absolute inset-x-0 bg-room-floor"
            style={{ top: floorTop, bottom: -stageHeight }}
          />

          {/* 배경: 그림의 벽·바닥 경계선을 floorTop 에 맞춘다 */}
          <Image
            source={BACKGROUND_SOURCE}
            resizeMode="stretch"
            className="absolute"
            style={getBackgroundFrame(stageSize.width, floorTop)}
            accessibilityIgnoresInvertColors
          />

          {/* 빈 곳 터치 = 선택 해제. 가구·마음이·버튼은 이 위에 있어서 터치를 먼저 받는다 */}
          {selectable && (
            <Pressable
              className="absolute inset-0"
              onPress={() => onSelect?.(null)}
              accessible={false}
              importantForAccessibility="no"
            />
          )}

          {/* 발밑 그림자 (방사형 그라데이션 근사: 바깥 옅은 타원 + 안쪽 진한 타원). 가구보다 먼저 깔아 둔다 */}
          <View
            pointerEvents="none"
            className="absolute items-center justify-center rounded-full bg-mascot-shadow/15"
            style={{
              left: feetX - mascotShadowWidth / 2,
              top: feetY - mascotShadowHeight / 2,
              width: mascotShadowWidth,
              height: mascotShadowHeight,
            }}
          >
            <View
              className="rounded-full bg-mascot-shadow/15"
              style={{ width: mascotShadowWidth * 0.7, height: mascotShadowHeight * 0.6 }}
            />
          </View>

          {entities.map(renderEntity)}

          {selectedBox && (
            <View
              pointerEvents="none"
              className="absolute border-2 border-primary bg-primary/20"
              style={toScreenBox(selectedBox)}
            />
          )}

          {editingBox && (
            <View
              pointerEvents="none"
              className={cn(
                'absolute border-2',
                editing?.blocked ? 'border-danger bg-danger/30' : 'border-accent-green bg-accent-green/30',
              )}
              style={toScreenBox(editingBox)}
            />
          )}

          {editing && dragFrame && (
            <View
              className="absolute"
              style={{ left: dragFrame.left, top: dragFrame.top, width: dragFrame.width, height: dragFrame.height }}
              {...editing.panHandlers}
            />
          )}

          {careEffect && onCareEffectDone && (
            <CareBurst
              effect={careEffect}
              mascot={mascotEntity.frame}
              origin={getCareOrigin(stageSize.width, visibleBottom, careEffect.originIndex)}
              onDone={onCareEffectDone}
            />
          )}

          {actionsPosition && (
            <View className="absolute flex-row gap-3" style={actionsPosition}>
              {actions.map((action) => (
                <ActionButton key={action.key} action={action} disabled={actionsDisabled} />
              ))}
            </View>
          )}
        </>
      )}
    </Animated.View>
  );
}

/** 돌봄 칸 순서(0~3) → 그 칸 가운데 (장면 좌표) */
function getCareOrigin(stageWidth: number, visibleBottom: number, index: number) {
  const tileWidth = (stageWidth - CARE_ROW_PADDING * 2 - CARE_ROW_GAP * 3) / 4;
  return {
    x: CARE_ROW_PADDING + tileWidth / 2 + index * (tileWidth + CARE_ROW_GAP),
    y: visibleBottom + CARE_TILE_BELOW_FLOOR,
  };
}

interface ActionSpec {
  key: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  /** move = 초록(옮기기), remove = 빨강(배치 해제) */
  tone: 'move' | 'remove';
  onPress?: () => void;
}

/** 고른 대상 아래에 뜨는 44dp 원형 아이콘 버튼 */
function ActionButton({ action, disabled }: { action: ActionSpec; disabled: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={action.label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={action.onPress}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full active:opacity-80 ios:shadow-card android:elevation-card',
        action.tone === 'move' ? 'bg-accent-green' : 'bg-danger',
        disabled && 'opacity-40',
      )}
    >
      <MaterialCommunityIcons name={action.icon} size={24} color={colors['on-primary']} />
    </Pressable>
  );
}
