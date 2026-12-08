import type { ImageSourcePropType } from 'react-native';

/**
 * 가구 에셋과 그리기 기준 (assets/images/myroom/furnitures).
 *
 * 바닥 좌표: 가로 1 = 화면 폭, 세로 1 = 보이는 바닥 높이(layout.room.floorHeight). 원근 없음.
 * - footprintW / footprintH: 바닥에 닿는 면 (다리·받침 끝을 감싼 상자). 겹침 판정은 이것만 쓴다 → 백엔드 items.footprint_w/h 와 같은 값
 * - drawWidth: PNG 전체(투명 여백 포함) 폭을 바닥 가로 단위로. 높이는 이미지 비율(imageWidth·imageHeight)로 정한다
 * - anchorX / anchorY: 그림 안에서 바닥 판정 상자의 "아래 가운데"가 오는 위치 (그림 폭·높이 대비 비율)
 * 값은 design/마이룸_최종/미리보기 합성 시안에서 원근을 걷어내고 잰 크기의 1.5배 (2026-12-07, 마음이와 같은 배율).
 */

export type FurnitureKey =
  | 'wardrobe'
  | 'sofa'
  | 'table'
  | 'chair'
  | 'lamp'
  | 'mushroom'
  | 'well'
  | 'fence'
  | 'bench'
  | 'mailbox'
  | 'pillar';

export interface FurnitureSpec {
  image: ImageSourcePropType;
  imageWidth: number;
  imageHeight: number;
  drawWidth: number;
  anchorX: number;
  anchorY: number;
  footprintW: number;
  footprintH: number;
}

export const FURNITURE_SPECS: Record<FurnitureKey, FurnitureSpec> = {
  wardrobe: {
    image: require('@/assets/images/myroom/furnitures/furniture_wardrobe.png'),
    imageWidth: 1280,
    imageHeight: 1150,
    drawWidth: 0.45,
    anchorX: 0.5,
    anchorY: 0.972,
    footprintW: 0.405,
    footprintH: 0.045,
  },
  sofa: {
    image: require('@/assets/images/myroom/furnitures/furniture_sofa.png'),
    imageWidth: 1174,
    imageHeight: 738,
    drawWidth: 0.4065,
    anchorX: 0.502,
    anchorY: 0.892,
    footprintW: 0.315,
    footprintH: 0.03,
  },
  table: {
    image: require('@/assets/images/myroom/furnitures/furniture_table.png'),
    imageWidth: 1000,
    imageHeight: 672,
    drawWidth: 0.2775,
    anchorX: 0.5,
    anchorY: 0.86,
    footprintW: 0.24,
    footprintH: 0.015,
  },
  chair: {
    image: require('@/assets/images/myroom/furnitures/furniture_chair.png'),
    imageWidth: 444,
    imageHeight: 766,
    drawWidth: 0.099,
    anchorX: 0.495,
    anchorY: 0.922,
    footprintW: 0.075,
    footprintH: 0.015,
  },
  lamp: {
    image: require('@/assets/images/myroom/furnitures/furniture_lamp.png'),
    imageWidth: 480,
    imageHeight: 1134,
    drawWidth: 0.1095,
    anchorX: 0.5,
    anchorY: 0.974,
    footprintW: 0.06,
    footprintH: 0.015,
  },
  mushroom: {
    image: require('@/assets/images/myroom/furnitures/furniture_mushroom.png'),
    imageWidth: 490,
    imageHeight: 447,
    drawWidth: 0.0975,
    anchorX: 0.507,
    anchorY: 0.933,
    footprintW: 0.045,
    footprintH: 0.015,
  },
  well: {
    image: require('@/assets/images/myroom/furnitures/furniture_well.png'),
    imageWidth: 840,
    imageHeight: 1012,
    drawWidth: 0.2325,
    anchorX: 0.5,
    anchorY: 0.935,
    footprintW: 0.18,
    footprintH: 0.045,
  },
  fence: {
    image: require('@/assets/images/myroom/furnitures/furniture_fence.png'),
    imageWidth: 1040,
    imageHeight: 462,
    drawWidth: 0.5895,
    anchorX: 0.5,
    anchorY: 0.896,
    footprintW: 0.57,
    footprintH: 0.015,
  },
  bench: {
    image: require('@/assets/images/myroom/furnitures/furniture_bench.png'),
    imageWidth: 904,
    imageHeight: 582,
    drawWidth: 0.246,
    anchorX: 0.502,
    anchorY: 0.918,
    footprintW: 0.21,
    footprintH: 0.015,
  },
  mailbox: {
    image: require('@/assets/images/myroom/furnitures/furniture_mailbox.png'),
    imageWidth: 484,
    imageHeight: 720,
    drawWidth: 0.0945,
    anchorX: 0.392,
    anchorY: 0.953,
    footprintW: 0.015,
    footprintH: 0.015,
  },
  pillar: {
    image: require('@/assets/images/myroom/furnitures/furniture_pillar.png'),
    imageWidth: 532,
    imageHeight: 810,
    drawWidth: 0.081,
    anchorX: 0.432,
    anchorY: 0.97,
    footprintW: 0.075,
    footprintH: 0.015,
  },
};

/** 바닥에 놓인 가구 1개. (x, y) 는 바닥 판정 상자의 왼쪽 위 (서버 placements 와 같은 좌표계) */
export interface FurniturePlacement {
  key: FurnitureKey;
  x: number;
  y: number;
}

/** 바닥 위 상자 (바닥 1×1 기준 비율). (x, y) 는 왼쪽 위 */
export interface FloorBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 서버와 같은 비교 오차 (myroom_service.py EPSILON) */
const EPSILON = 1e-6;

/** 바닥 위 점 (바닥 1×1 기준 비율) */
export interface FloorPoint {
  x: number;
  y: number;
}

/**
 * 마음이 바닥 판정 상자 크기 (서버 CHARACTER_FOOTPRINT 0.1×0.1).
 * 마음이 발끝 = 상자의 아래 가운데. 서버 position 은 상자의 왼쪽 위다.
 */
export const MASCOT_FOOTPRINT = 0.1;

/** 상자가 바닥 밖으로 나가지 않게 왼쪽 위 위치를 붙잡는다 */
export function clampBoxToFloor(x: number, y: number, w: number, h: number): FloorPoint {
  return { x: Math.min(Math.max(x, 0), 1 - w), y: Math.min(Math.max(y, 0), 1 - h) };
}

/** 위치를 정한 적 없는 마음이의 자리: 발끝이 바닥 한가운데 */
export function getCenteredMascotPosition(): FloorPoint {
  return { x: 0.5 - MASCOT_FOOTPRINT / 2, y: 0.5 - MASCOT_FOOTPRINT };
}

/** 마음이 바닥 판정 상자. position 이 없으면 바닥 한가운데 (앱은 이때도 마음이를 장애물로 친다) */
export function getMascotFloorBox(position: FloorPoint | null): FloorBox {
  const { x, y } = position ?? getCenteredMascotPosition();
  return { x, y, w: MASCOT_FOOTPRINT, h: MASCOT_FOOTPRINT };
}

/** 마음이 발끝(상자 아래 가운데)의 바닥 좌표 */
export function getMascotFeet(position: FloorPoint | null): FloorPoint {
  const box = getMascotFloorBox(position);
  return { x: box.x + box.w / 2, y: box.y + box.h };
}

/** 가구의 바닥 판정 상자 */
export function getFootprintBox(placement: FurniturePlacement): FloorBox {
  const spec = FURNITURE_SPECS[placement.key];
  return { x: placement.x, y: placement.y, w: spec.footprintW, h: spec.footprintH };
}

/** 두 상자가 겹치는지. 변이 맞닿은 것은 겹치지 않은 것으로 본다 (서버 _overlaps 와 같은 규칙) */
export function boxesOverlap(a: FloorBox, b: FloorBox): boolean {
  return (
    a.x < b.x + b.w - EPSILON && b.x < a.x + a.w - EPSILON && a.y < b.y + b.h - EPSILON && b.y < a.y + a.h - EPSILON
  );
}

/** 바닥 판정 상자가 바닥 밖으로 나가지 않게 위치를 붙잡는다 */
export function clampToFloor(key: FurnitureKey, x: number, y: number): FurniturePlacement {
  const spec = FURNITURE_SPECS[key];
  return { key, ...clampBoxToFloor(x, y, spec.footprintW, spec.footprintH) };
}

/** 바닥 한가운데에 놓은 배치 (배치 화면 첫 위치) */
export function getCenteredPlacement(key: FurnitureKey): FurniturePlacement {
  const spec = FURNITURE_SPECS[key];
  return clampToFloor(key, 0.5 - spec.footprintW / 2, 0.5 - spec.footprintH / 2);
}

/** 바닥 크기(dp)와 바닥선 위치로 가구 그림의 화면 위치·크기를 구한다 */
export function getFurnitureFrame(
  placement: FurniturePlacement,
  floor: { left: number; top: number; width: number; height: number },
) {
  const spec = FURNITURE_SPECS[placement.key];
  const width = spec.drawWidth * floor.width;
  const height = (width * spec.imageHeight) / spec.imageWidth;
  const baseCenterX = floor.left + (placement.x + spec.footprintW / 2) * floor.width;
  const baseBottomY = floor.top + (placement.y + spec.footprintH) * floor.height;
  return {
    left: baseCenterX - spec.anchorX * width,
    top: baseBottomY - spec.anchorY * height,
    width,
    height,
    /** 바닥 판정 상자의 가로 가운데 (선택 버튼 위치 기준) */
    baseCenterX,
    /** 앞뒤 정렬 기준 (바닥 판정 상자의 아래 끝, 클수록 앞) */
    baseBottomY,
  };
}
