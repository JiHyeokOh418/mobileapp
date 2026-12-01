import type { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { ImageSourcePropType } from 'react-native';

export type CareActionId = 'snack' | 'wash' | 'play';
export type Season = 'winter' | 'autumn';

export interface RoomMascot {
  name: string;
  level: number;
  stageLabel: string;
  nextStageLabel: string;
  /** 다음 단계까지 진행률 (0~100) */
  progress: number;
}

export interface CareAction {
  id: CareActionId;
  label: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  /** 비용 표시 (예: "무료") */
  costLabel: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  season: Season;
  image: ImageSourcePropType | null;
}

/**
 * 에셋을 넣은 뒤 null 을 require 로 바꾸면 placeholder 대신 이미지가 표시된다.
 * 예) MYROOM_MASCOT_SOURCE = require('@/assets/images/mascot-body.png')
 */
export const MYROOM_MASCOT_SOURCE: ImageSourcePropType | null = null;
/** assets/images/icon-bag.png */
export const SHOP_ICON_SOURCE: ImageSourcePropType | null = null;
/** assets/images/icon-book.png */
export const BOOK_ICON_SOURCE: ImageSourcePropType | null = null;

export const roomPoints = 1240;

export const roomMascot: RoomMascot = {
  name: '마음이',
  level: 27,
  stageLabel: '잎 단계',
  nextStageLabel: '봉오리',
  progress: 52,
};

export const careActions: CareAction[] = [
  { id: 'snack', label: '간식주기', icon: 'cookie-outline', costLabel: '무료' },
  { id: 'wash', label: '씻기기', icon: 'water-outline', costLabel: '무료' },
  { id: 'play', label: '놀아주기', icon: 'soccer', costLabel: '무료' },
];

/** 이미지: assets/images/items/{fish,potato,tang,chest}.png */
export const inventoryItems: InventoryItem[] = [
  { id: 'fish', name: '붕어빵', season: 'winter', image: null },
  { id: 'potato', name: '군고구마', season: 'winter', image: null },
  { id: 'tang', name: '탕후루', season: 'winter', image: null },
  { id: 'chest', name: '군밤', season: 'autumn', image: null },
];
