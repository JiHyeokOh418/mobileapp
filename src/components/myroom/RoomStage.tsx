import { useState } from 'react';
import { Animated, Image, View, type GestureResponderHandlers, type LayoutChangeEvent } from 'react-native';

import type { CharacterLayerParams } from '@/components/character/characterAssets';
import CharacterFigure from '@/components/character/CharacterFigure';
import {
  FURNITURE_SPECS,
  getFootprintBox,
  getFurnitureFrame,
  type FurniturePlacement,
} from '@/components/myroom/furnitureAssets';
import { cn } from '@/lib/utils';
import { layout } from '@/theme';

const {
  floorHeight,
  mascotWidth,
  mascotHeight,
  mascotShadowWidth,
  mascotShadowHeight,
  sheetClosedHeight,
} = layout.room;

/** 판정 상자가 너무 얇으면(깊이 0.015 = 4.5dp) 보이지 않으므로 그릴 때만 최소 높이를 둔다 */
const MIN_HITBOX_HEIGHT = 6;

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

/** 배치 화면에서 옮기고 있는 가구 */
export interface EditingFurniture {
  placement: FurniturePlacement;
  /** 다른 가구·마음이와 겹치면 true (판정 상자를 빨간색으로) */
  blocked: boolean;
  /** 가구 그림에 붙일 드래그 핸들러 (PanResponder) */
  panHandlers: GestureResponderHandlers;
}

interface RoomStageProps {
  mascotName: string;
  character: CharacterLayerParams;
  /** 방에 놓인 가구 (배치 화면에서는 옮기는 가구를 뺀 나머지) */
  furnitures: FurniturePlacement[];
  /** 시트가 열린 만큼 장면을 위로 올리는 값 (useRoomSheet 의 stageOffset). 없으면 고정 */
  offsetY?: Animated.AnimatedNode;
  /**
   * 보이는 바닥 아래에 비워 둘 높이. 기본값은 닫힌 시트 높이(마이룸).
   * 탭바가 없는 배치 화면은 탭바 높이만큼 더 비워서 바닥이 마이룸과 같은 자리에 오게 한다.
   */
  bottomReserved?: number;
  /** 배치 화면: 옮기는 가구 (판정 상자 표시 + 드래그) */
  editing?: EditingFurniture;
}

/**
 * 방 장면 (벽 + 바닥 + 가구 + 마음이).
 * 실내 배경 그림의 벽(가구 배치 불가)·바닥(가구 배치 가능) 경계선을 floorTop 에 맞춰 깐다.
 * 보이는 바닥은 기기와 상관없이 floorHeight 로 고정하고 닫힌 시트 바로 위에 붙인다. 남는 위쪽 공간은 모두 벽.
 * 마음이는 보이는 바닥 한가운데에 발끝이 오도록 배치한다 (바닥 기준 좌표라 기기마다 같은 위치).
 * 좌표가 측정한 화면 높이에 따라 달라지므로 위치·크기는 style 로 전달한다.
 */
export default function RoomStage({
  mascotName,
  character,
  furnitures,
  offsetY,
  bottomReserved = sheetClosedHeight,
  editing,
}: RoomStageProps) {
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const stageHeight = stageSize.height;

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setStageSize({ width, height });
  };

  const visibleBottom = stageHeight - bottomReserved;
  const floorTop = visibleBottom - floorHeight;
  const mascotFeetY = floorTop + floorHeight / 2;

  // 가구: 바닥 판정 상자의 아래 끝이 마음이 발끝보다 위(뒤)면 마음이 뒤에, 아니면 앞에 그린다
  const floor = { left: 0, top: floorTop, width: stageSize.width, height: floorHeight };
  const drawn = [
    ...furnitures.map((placement) => ({ placement, isEditing: false })),
    ...(editing ? [{ placement: editing.placement, isEditing: true }] : []),
  ]
    .map((entry) => ({ ...entry, frame: getFurnitureFrame(entry.placement, floor) }))
    .sort((a, b) => a.frame.baseBottomY - b.frame.baseBottomY);
  const renderFurnitures = (inFront: boolean) =>
    drawn
      .filter(({ frame }) => frame.baseBottomY > mascotFeetY === inFront)
      .map(({ placement, frame }) => (
        <Image
          key={placement.key}
          source={FURNITURE_SPECS[placement.key].image}
          resizeMode="contain"
          className="absolute"
          style={{ left: frame.left, top: frame.top, width: frame.width, height: frame.height }}
          accessibilityIgnoresInvertColors
        />
      ));

  // 옮기는 가구의 바닥 판정 상자 (초록 = 놓을 수 있음, 빨강 = 겹침)
  const hitbox = editing ? getFootprintBox(editing.placement) : null;
  // 드래그 영역: 그림과 같은 크기의 투명 상자를 장면 맨 위 고정 자리에 둔다.
  // 그림은 마음이 뒤/앞 목록 사이를 옮겨 다니며 다시 만들어지는데, 핸들러를 그림에 붙이면 그때 제스처가 끊긴다 (바닥 가운데서 멈춤)
  const dragFrame = drawn.find((entry) => entry.isEditing)?.frame ?? null;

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
          <View className="absolute inset-x-0 bg-room-floor" style={{ top: floorTop, bottom: -stageHeight }} />

          {/* 배경: 그림의 벽·바닥 경계선을 floorTop 에 맞춘다 */}
          <Image
            source={BACKGROUND_SOURCE}
            resizeMode="stretch"
            className="absolute"
            style={getBackgroundFrame(stageSize.width, floorTop)}
            accessibilityIgnoresInvertColors
          />

          {renderFurnitures(false)}

          {/* 발밑 그림자 (방사형 그라데이션 근사: 바깥 옅은 타원 + 안쪽 진한 타원) */}
          <View
            className="absolute items-center justify-center self-center rounded-full bg-mascot-shadow/15"
            style={{
              top: mascotFeetY - mascotShadowHeight / 2,
              width: mascotShadowWidth,
              height: mascotShadowHeight,
            }}
          >
            <View
              className="rounded-full bg-mascot-shadow/15"
              style={{ width: mascotShadowWidth * 0.7, height: mascotShadowHeight * 0.6 }}
            />
          </View>

          <View
            className="absolute self-center"
            style={{ top: mascotFeetY - mascotHeight, width: mascotWidth, height: mascotHeight }}
          >
            <CharacterFigure {...character} className="h-full w-full" accessibilityLabel={`${mascotName} 캐릭터`} />
          </View>

          {renderFurnitures(true)}

          {hitbox && (
            <View
              pointerEvents="none"
              className={cn(
                'absolute border-2',
                editing?.blocked ? 'border-danger bg-danger/30' : 'border-accent-green bg-accent-green/30',
              )}
              style={{
                left: floor.left + hitbox.x * floor.width,
                top: floorTop + hitbox.y * floorHeight,
                width: hitbox.w * floor.width,
                height: Math.max(hitbox.h * floorHeight, MIN_HITBOX_HEIGHT),
              }}
            />
          )}

          {editing && dragFrame && (
            <View
              className="absolute"
              style={{ left: dragFrame.left, top: dragFrame.top, width: dragFrame.width, height: dragFrame.height }}
              {...editing.panHandlers}
            />
          )}
        </>
      )}
    </Animated.View>
  );
}
