import type { ImageSourcePropType } from 'react-native';

import { emojiSource, type EmojiName } from '@/components/common/Emoji';

export type CareActionId = 'snack' | 'wash' | 'play';

export interface CareAction {
  id: CareActionId;
  label: string;
  /** 3D 아이콘 */
  icon: EmojiName;
  /** 비용 표시 (예: "무료") */
  costLabel: string;
}

// 에셋을 넣은 뒤 null 을 require 로 바꾸면 placeholder 대신 이미지가 표시된다.
/** assets/images/icon-bag.png */
export const SHOP_ICON_SOURCE: ImageSourcePropType | null = emojiSource('shopping_bags');
/** assets/images/icon-book.png */
export const BOOK_ICON_SOURCE: ImageSourcePropType | null = emojiSource('books');

export const careActions: CareAction[] = [
  { id: 'snack', label: '간식주기', icon: 'cookie', costLabel: '무료' },
  { id: 'wash', label: '씻기기', icon: 'bubbles', costLabel: '무료' },
  { id: 'play', label: '놀아주기', icon: 'soccer_ball', costLabel: '무료' },
];
