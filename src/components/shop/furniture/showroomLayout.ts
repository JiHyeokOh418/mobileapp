import type { ImageSourcePropType } from 'react-native';

import type { FurnitureKey, FurniturePlacement } from '@/components/myroom/furnitureAssets';

/**
 * 가구점 쇼룸 배치. 마이룸과 같은 바닥 좌표(가로 1 = 화면 폭, 세로 1 = floorHeight)와 FURNITURE_SPECS 로 그려서
 * 방에 놓았을 때와 같은 크기로 보이게 한다. 11개를 한 방에 놓기엔 좁아서 실내관 / 정원관으로 나눈다.
 * 배치 (x, y) 는 바닥 판정 상자의 왼쪽 위 (마이룸 placements 와 같은 좌표계). 뒤쪽 줄에 큰 가구.
 */

export type ShowroomHall = 'indoor' | 'outdoor';

export interface HallSpec {
  title: string;
  background: ImageSourcePropType;
  /** 배경 그림 비율 (폭 / 높이) */
  backgroundAspect: number;
  /** 배경 그림에서 벽(또는 생울타리)과 바닥(잔디)이 만나는 선의 세로 비율 */
  floorTopRatio: number;
  placements: FurniturePlacement[];
}

const at = (key: FurnitureKey, x: number, y: number): FurniturePlacement => ({ key, x, y });

export const HALLS: Record<ShowroomHall, HallSpec> = {
  indoor: {
    title: '실내관',
    background: require('@/assets/images/shop/furniture-store.jpg'),
    backgroundAspect: 1560 / 2000,
    // 마이룸 bg-indoor.jpg 와 같은 경계선 (RoomStage BACKGROUND_FLOOR_TOP_RATIO)
    floorTopRatio: 1080 / 2000,
    placements: [
      at('wardrobe', 0.02, 0.1),
      at('sofa', 0.46, 0.16),
      at('lamp', 0.84, 0.1),
      at('table', 0.16, 0.6),
      at('chair', 0.6, 0.62),
    ],
  },
  outdoor: {
    title: '정원관',
    background: require('@/assets/images/shop/outdoor.jpg'),
    backgroundAspect: 1560 / 2000,
    // 생울타리 아래 잔디가 시작하는 선
    floorTopRatio: 1110 / 2000,
    placements: [
      at('fence', 0.04, 0.06),
      at('well', 0.73, 0.1),
      at('bench', 0.08, 0.52),
      at('mailbox', 0.44, 0.46),
      at('pillar', 0.62, 0.56),
      at('mushroom', 0.84, 0.7),
    ],
  },
};

export const HALL_ORDER: ShowroomHall[] = ['indoor', 'outdoor'];

/**
 * 배경 그림의 바닥선을 화면의 바닥선(floorTop)에 맞추는 크기·위치 (RoomStage getBackgroundFrame 과 같은 방식).
 * 그림의 바닥이 floorTop 아래 화면 끝까지, 벽이 위쪽 공간을, 그림 폭이 화면 폭을 모두 덮는 가장 작은 크기.
 */
export function getHallBackgroundFrame(hall: HallSpec, screenWidth: number, screenHeight: number, floorTop: number) {
  const { floorTopRatio: ratio, backgroundAspect: aspect } = hall;
  const height = Math.max((screenHeight - floorTop) / (1 - ratio), floorTop / ratio, screenWidth / aspect);
  const width = height * aspect;
  return { left: (screenWidth - width) / 2, top: floorTop - height * ratio, width, height };
}
