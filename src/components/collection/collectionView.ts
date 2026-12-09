import type { ImageSourcePropType } from 'react-native';

import type {
  ExpressionCategory,
  ExpressionCollectionItem,
  FlowerCollectionItem,
  SnackCollectionItem,
} from '@/apis/collection.api';
import type { Season } from '@/apis/shop.api';

/** 도감 종류 = 상세 화면 탭 (라우트 /collection/[tab]) */
export type CollectionTab = 'flower' | 'expression' | 'snack';

export interface CollectionTabInfo {
  id: CollectionTab;
  /** 상세 화면 탭 라벨 */
  tabLabel: string;
  /** 상세 화면 제목 · 책 표지 두 번째 줄 */
  title: string;
  /** 책 표지 오른쪽 아래 뱃지 */
  countLabel: string;
  cover: ImageSourcePropType;
  /** 스티커 다이어리 표지 큰 글자 / 책 아래 영문 이름 / 표지 기울기(도) / 빈 상태 문구 단위 (아직 모은 꽃이 없어요) */
  bookWord: string;
  bookTitle: string;
  tilt: number;
  unitLabel: string;
}

export const COLLECTION_TABS: readonly CollectionTabInfo[] = [
  {
    id: 'flower',
    tabLabel: '꽃',
    title: '꽃 도감',
    countLabel: '모은 꽃',
    cover: require('@/assets/images/collection/cover-flower.png'),
    bookWord: 'FLOWER',
    bookTitle: 'Flowers',
    tilt: -3,
    unitLabel: '꽃',
  },
  {
    id: 'expression',
    tabLabel: '표정',
    title: '표정 앨범',
    countLabel: '모은 표정',
    cover: require('@/assets/images/collection/cover-expression.png'),
    bookWord: 'FACES',
    bookTitle: 'Faces',
    tilt: 3,
    unitLabel: '표정',
  },
  {
    id: 'snack',
    tabLabel: '계절 아이템',
    title: '간식 도감',
    countLabel: '모은 간식',
    cover: require('@/assets/images/collection/cover-snack.png'),
    bookWord: 'SNACKS',
    bookTitle: 'Snacks',
    tilt: -1.2,
    unitLabel: '간식',
  },
];

export const isCollectionTab = (value: unknown): value is CollectionTab =>
  COLLECTION_TABS.some((tab) => tab.id === value);

export const getCollectionTabInfo = (tab: CollectionTab): CollectionTabInfo =>
  COLLECTION_TABS.find((info) => info.id === tab) ?? COLLECTION_TABS[0];

/** 계절 필터 (꽃·간식 탭). 'all' = 전체, 'common' = 사계절(공통) */
export type SeasonFilter = 'all' | Season;

export const SEASON_FILTERS: readonly { id: SeasonFilter; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'spring', label: '봄' },
  { id: 'summer', label: '여름' },
  { id: 'autumn', label: '가을' },
  { id: 'winter', label: '겨울' },
  { id: 'common', label: '공통' },
];

/** 카드 보조 줄의 계절 이름 ("가을 꽃", "사계절 간식") */
const SEASON_NAME: Record<Season, string> = {
  spring: '봄',
  summer: '여름',
  autumn: '가을',
  winter: '겨울',
  common: '사계절',
};

const EXPRESSION_CATEGORY_LABEL: Record<ExpressionCategory, string> = {
  mood: '기분 표정',
  care: '돌봄 표정',
  season: '계절 표정',
};

/** 카드 그림 종류: 꽃은 bloom 레이어, 표정은 내 마음이 얼굴, 간식은 아이템 이미지 */
export type CollectionVisual =
  | { type: 'flower'; flowerId: number }
  | { type: 'expression'; expressionId: number }
  | { type: 'snack'; itemId: number };

/** 세 도감이 함께 쓰는 카드 한 장 */
export interface CollectionCardModel {
  key: string;
  collected: boolean;
  /** 계절 필터용 (표정은 없음) */
  season: Season | null;
  name: string;
  /** 이름 아래 줄 (예: 가을 꽃 · No.009) */
  subText: string;
  /** 맨 아래 줄 (예: 피운 날 10.25 · 꽃말 진심). 모은 카드만 */
  metaText: string | null;
  visual: CollectionVisual;
}

const formatNo = (no: number) => `No.${String(no).padStart(3, '0')}`;

/** ISO 시각 → "10.25" (기기 시간대 기준) */
function formatMonthDay(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getMonth() + 1}.${String(date.getDate()).padStart(2, '0')}`;
}

const joinMeta = (parts: (string | null)[]) => {
  const text = parts.filter(Boolean).join(' · ');
  return text || null;
};

export function toFlowerCard(flower: FlowerCollectionItem): CollectionCardModel {
  const bloomedDay = formatMonthDay(flower.bloomedAt);
  return {
    key: `flower-${flower.flowerId}`,
    collected: flower.collected,
    season: flower.season,
    name: flower.name,
    subText: `${SEASON_NAME[flower.season]} 꽃 · ${formatNo(flower.flowerNo)}`,
    metaText: flower.collected
      ? joinMeta([
          bloomedDay && `피운 날 ${bloomedDay}`,
          flower.flowerLanguage ? `꽃말 ${flower.flowerLanguage}` : null,
        ])
      : null,
    visual: { type: 'flower', flowerId: flower.flowerId },
  };
}

export function toExpressionCard(expression: ExpressionCollectionItem): CollectionCardModel {
  const firstSeenDay = formatMonthDay(expression.firstSeenAt);
  const seenCount = expression.seenCount ?? 0;
  return {
    key: `expression-${expression.expressionId}`,
    collected: expression.collected,
    season: null,
    name: expression.name,
    subText: `${EXPRESSION_CATEGORY_LABEL[expression.category]} · ${formatNo(expression.expressionId)}`,
    metaText: expression.collected
      ? joinMeta([firstSeenDay && `처음 본 날 ${firstSeenDay}`, seenCount > 0 ? `${seenCount}번 봤어요` : null])
      : null,
    visual: { type: 'expression', expressionId: expression.expressionId },
  };
}

export function toSnackCard(snack: SnackCollectionItem): CollectionCardModel {
  // 상시 판매(null) 간식은 공통으로 묶는다
  const season = snack.season ?? 'common';
  const acquiredDay = formatMonthDay(snack.acquiredAt);
  return {
    key: `snack-${snack.itemId}`,
    collected: snack.collected,
    season,
    name: snack.name,
    subText: `${SEASON_NAME[season]} 간식`,
    metaText: snack.collected
      ? joinMeta([acquiredDay && `처음 받은 날 ${acquiredDay}`, `가진 ${snack.quantity ?? 0}개`])
      : null,
    visual: { type: 'snack', itemId: snack.itemId },
  };
}

/** 계절 칩 옆 숫자: 그 계절에서 모은 개수 */
export function countCollectedBySeason(cards: CollectionCardModel[]): Record<Season, number> {
  const counts: Record<Season, number> = { spring: 0, summer: 0, autumn: 0, winter: 0, common: 0 };
  for (const card of cards) {
    if (card.collected && card.season) counts[card.season] += 1;
  }
  return counts;
}

export const filterBySeason = (cards: CollectionCardModel[], filter: SeasonFilter) =>
  filter === 'all' ? cards : cards.filter((card) => card.season === filter);

export const formatCount = (collected: number | undefined, total: number | undefined) =>
  collected === undefined || total === undefined ? '- / -' : `${collected} / ${total}`;
