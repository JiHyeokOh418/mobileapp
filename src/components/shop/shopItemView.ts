import type { ImageSourcePropType } from 'react-native';

import { PURCHASE_QUANTITY_MAX, PURCHASE_QUANTITY_MIN, type ItemCategory, type Season, type ShopItem } from '@/apis/shop.api';
import { getItemImage, isBasicItem } from '@/components/item/itemAssets';

/** 상점 탭 (간식 / 가구). 배경·케어 카테고리는 아직 상점 탭이 없다 */
export type ShopTab = Extract<ItemCategory, 'snack' | 'furniture'>;

export const SHOP_TABS: { id: ShopTab; label: string }[] = [
  { id: 'snack', label: '간식' },
  { id: 'furniture', label: '가구' },
];

export const SEASON_LABEL: Record<Season, string> = {
  spring: '봄',
  summer: '여름',
  autumn: '가을',
  winter: '겨울',
  common: '사계절',
};

/**
 * 상점에 보여 줄 상품인지. GET /myroom/shop 은 아이템 전체를 주므로 앱에서 거른다.
 * - 기본 씻기기·먹이기(id 1, 2)는 상점에 표시하지 않음
 * - 다른 계절 상품은 표시하지 않음 (이번 계절 + 계절 없는 상품만)
 */
export function isVisibleInShop(item: ShopItem, currentSeason: Season): boolean {
  if (isBasicItem(item.itemId)) return false;
  return !item.season || item.season === 'common' || item.season === currentSeason;
}

/** 계정 레벨이 해금 레벨에 못 미치면 해금 레벨, 아니면 null (서버 locked 도 함께 본다) */
export function getLockedLevel(item: ShopItem, accountLevel: number): number | null {
  const unlockLevel = item.unlockLevel ?? 0;
  if (unlockLevel > accountLevel) return unlockLevel;
  return item.locked ? unlockLevel : null;
}

export const getLockLabel = (level: number) => `Lv.${level}이 되면 열려요`;

/** 에셋은 모두 앱에 있으므로 고정 id 로 찾는다 (imageUrl 은 쓰지 않음) */
export const getShopItemImage = (item: ShopItem): ImageSourcePropType | null => getItemImage(item.itemId);

export const formatPoint = (point: number) => `${point.toLocaleString('ko-KR')}P`;

/** 살 수 있는 최대 개수: 남는 포인트 안에서, 서버 한도(PURCHASE_QUANTITY_MAX)까지. 가게 상관없이 같은 규칙 */
export function getMaxPurchaseQuantity(item: ShopItem, pointBalance: number): number {
  const affordable = item.price > 0 ? Math.floor(pointBalance / item.price) : PURCHASE_QUANTITY_MAX;
  return Math.max(PURCHASE_QUANTITY_MIN, Math.min(PURCHASE_QUANTITY_MAX, affordable));
}

/** 목적격 조사: 받침 있으면 '을', 없으면 '를' (붕어빵을 / 소파를). 한글이 아니면 '을(를)' */
export function withObjectParticle(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return `${word}을(를)`;
  return `${word}${code % 28 === 0 ? '를' : '을'}`;
}
