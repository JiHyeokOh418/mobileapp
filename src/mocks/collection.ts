/**
 * 도감 mock — collection.api.ts 의 CollectionApi 와 같은 모양으로 응답한다.
 * - 꽃: 꽃 에셋 목록(19종) 기준. 피운 꽃 몇 개 + 캐릭터 mock 이 만개하면 그 꽃도 등록
 * - 표정: 표정 에셋 목록(10종) 기준. 본 표정 몇 개 + 캐릭터의 지금 표정
 * - 간식: 아이템 mock 의 계절 간식(기본 먹이기 제외) + 얻은 기록(mocks/items.ts)
 * 꽃말·표정 분류·날짜는 임시값이다.
 */
import type {
  CollectionApi,
  ExpressionCategory,
  ExpressionCollectionResponse,
  FlowerCollectionResponse,
  SnackCollectionResponse,
} from '@/apis/collection.api';
import type { Season } from '@/apis/shop.api';
import { CHARACTER_EXPRESSIONS, CHARACTER_FLOWERS } from '@/components/character/characterAssets';
import { isBasicItem } from '@/components/item/itemAssets';
import { getMockCharacter } from '@/mocks/character';
import { getAcquisition, getOwnedQuantity, MOCK_ITEMS } from '@/mocks/items';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const FLOWER_SEASON: Record<string, Season> = {
  봄: 'spring',
  여름: 'summer',
  가을: 'autumn',
  겨울: 'winter',
  사계절: 'common',
};

const FLOWER_LANGUAGE: Partial<Record<number, string>> = {
  1: '정신의 아름다움',
  6: '동경',
  9: '진심',
  10: '고귀함',
  13: '애타는 사랑',
  17: '진정한 우정',
};

/** 이미 피운 꽃 (flowerId → 피운 시각) */
const BLOOMED_FLOWERS = new Map<number, string>([
  [1, '2026-04-08T10:00:00+09:00'],
  [6, '2026-07-15T10:00:00+09:00'],
  [9, '2026-10-25T10:00:00+09:00'],
  [10, '2026-11-02T10:00:00+09:00'],
  [13, '2026-12-01T10:00:00+09:00'],
  [17, '2026-09-12T10:00:00+09:00'],
]);

const MOCK_MAX_LEVEL = 4;

/** 표정 분류 (expressionId → 분류) */
const EXPRESSION_CATEGORY: Record<number, ExpressionCategory> = {
  1: 'mood',
  2: 'mood',
  3: 'mood',
  4: 'mood',
  5: 'mood',
  6: 'mood',
  7: 'care',
  8: 'care',
  9: 'care',
  10: 'season',
};

/** 이미 본 표정 (expressionId → 처음 본 시각·본 횟수) */
const SEEN_EXPRESSIONS = new Map<number, { firstSeenAt: string; seenCount: number }>([
  [1, { firstSeenAt: '2026-04-01T10:00:00+09:00', seenCount: 42 }],
  [2, { firstSeenAt: '2026-04-03T10:00:00+09:00', seenCount: 12 }],
  [3, { firstSeenAt: '2026-05-10T10:00:00+09:00', seenCount: 5 }],
  [6, { firstSeenAt: '2026-06-21T10:00:00+09:00', seenCount: 3 }],
  [7, { firstSeenAt: '2026-08-02T10:00:00+09:00', seenCount: 8 }],
  [9, { firstSeenAt: '2026-11-14T10:00:00+09:00', seenCount: 2 }],
]);

function getFlowers(): FlowerCollectionResponse {
  const character = getMockCharacter();
  const bloomed = new Map(BLOOMED_FLOWERS);
  // 캐릭터 mock 이 만개했으면 그 꽃도 도감에 등록된 것으로 본다
  if (character.level >= MOCK_MAX_LEVEL && character.currentFlower && !bloomed.has(character.currentFlower.flowerId)) {
    bloomed.set(character.currentFlower.flowerId, new Date().toISOString());
  }

  const flowers = CHARACTER_FLOWERS.map((flower) => {
    const bloomedAt = bloomed.get(flower.id) ?? null;
    return {
      flowerId: flower.id,
      flowerNo: flower.id,
      name: flower.name,
      season: FLOWER_SEASON[flower.season] ?? 'common',
      flowerLanguage: FLOWER_LANGUAGE[flower.id] ?? null,
      collected: bloomedAt !== null,
      bloomedAt,
    };
  });

  return {
    collectedCount: flowers.filter((f) => f.collected).length,
    totalCount: flowers.length,
    flowers,
  };
}

function getExpressions(): ExpressionCollectionResponse {
  const moodId = getMockCharacter().mood?.expressionId ?? null;

  const expressions = CHARACTER_EXPRESSIONS.map((expression) => {
    const seen =
      SEEN_EXPRESSIONS.get(expression.id) ??
      (expression.id === moodId ? { firstSeenAt: new Date().toISOString(), seenCount: 1 } : null);
    return {
      expressionId: expression.id,
      name: expression.label,
      category: EXPRESSION_CATEGORY[expression.id] ?? 'mood',
      imageUrl: null,
      conditionText: null,
      collected: seen !== null,
      firstSeenAt: seen?.firstSeenAt ?? null,
      seenCount: seen?.seenCount ?? 0,
    };
  });

  return {
    collectedCount: expressions.filter((e) => e.collected).length,
    totalCount: expressions.length,
    expressions,
  };
}

function getSnacks(): SnackCollectionResponse {
  const items = MOCK_ITEMS.filter((item) => item.category === 'snack' && !isBasicItem(item.itemId)).map((item) => {
    const acquisition = getAcquisition(item.itemId);
    return {
      itemId: item.itemId,
      name: item.name,
      imageUrl: null,
      description: item.description,
      season: item.season,
      collected: acquisition !== null,
      quantity: getOwnedQuantity(item.itemId),
      totalAcquired: acquisition?.totalAcquired ?? 0,
      acquiredAt: acquisition?.acquiredAt ?? null,
    };
  });

  return {
    collectedCount: items.filter((i) => i.collected).length,
    totalCount: items.length,
    items,
  };
}

export const mockCollectionApi: CollectionApi = {
  getFlowers: async () => {
    await delay(200);
    return getFlowers();
  },
  getExpressions: async () => {
    await delay(200);
    return getExpressions();
  },
  getSnacks: async () => {
    await delay(200);
    return getSnacks();
  },
};
