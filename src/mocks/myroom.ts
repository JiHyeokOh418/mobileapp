import type { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { ImageSourcePropType } from 'react-native';

export type CareActionId = 'snack' | 'wash' | 'play';

export interface CareAction {
  id: CareActionId;
  label: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  /** 비용 표시 (예: "무료") */
  costLabel: string;
}

// 에셋을 넣은 뒤 null 을 require 로 바꾸면 placeholder 대신 이미지가 표시된다.
/** assets/images/icon-bag.png */
export const SHOP_ICON_SOURCE: ImageSourcePropType | null = null;
/** assets/images/icon-book.png */
export const BOOK_ICON_SOURCE: ImageSourcePropType | null = null;

export const careActions: CareAction[] = [
  { id: 'snack', label: '간식주기', icon: 'cookie-outline', costLabel: '무료' },
  { id: 'wash', label: '씻기기', icon: 'water-outline', costLabel: '무료' },
  { id: 'play', label: '놀아주기', icon: 'soccer', costLabel: '무료' },
];
