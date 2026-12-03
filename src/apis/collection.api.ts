/**
 * 도감 API (.claude/rule/backend_api.md [myroom] GET /myroom/collections/flowers, /expressions, /snacks).
 * 세 도감 모두 전체 목록 + 모았는지(collected) + 모은 수/전체 수 구조다.
 * EXPO_PUBLIC_USE_MOCK_API 가 'false' 가 아니면 mock(src/mocks/collection.ts)을 쓴다.
 */
import { apiRequest } from '@/apis/client';
import type { Season } from '@/apis/shop.api';
import { mockCollectionApi } from '@/mocks/collection';

/** FlowerCollectionItemResponseDTO (못 모은 꽃도 온다) */
export interface FlowerCollectionItem {
  flowerId: number;
  flowerNo: number;
  name: string;
  season: Season;
  flowerLanguage?: string | null;
  collected: boolean;
  /** 처음 피운 시각 (못 모았으면 null) */
  bloomedAt?: string | null;
}

/** FlowerCollectionResponseDTO */
export interface FlowerCollectionResponse {
  collectedCount: number;
  totalCount: number;
  flowers: FlowerCollectionItem[];
}

export type ExpressionCategory = 'mood' | 'care' | 'season';

/** ExpressionCollectionItemResponseDTO */
export interface ExpressionCollectionItem {
  expressionId: number;
  name: string;
  category: ExpressionCategory;
  imageUrl?: string | null;
  /** 얻는 조건 안내 (지금은 화면에 쓰지 않음) */
  conditionText?: string | null;
  collected: boolean;
  firstSeenAt?: string | null;
  seenCount?: number;
}

/** ExpressionCollectionResponseDTO */
export interface ExpressionCollectionResponse {
  collectedCount: number;
  totalCount: number;
  expressions: ExpressionCollectionItem[];
}

/** SnackCollectionItemResponseDTO (못 얻은 간식도 온다. 판매 중단 간식은 얻은 적이 있을 때만) */
export interface SnackCollectionItem {
  itemId: number;
  name: string;
  imageUrl?: string | null;
  description?: string | null;
  /** null = 상시 판매 */
  season?: Season | null;
  /** 한 번이라도 얻었으면 true (다 써서 0개여도 true) */
  collected: boolean;
  /** 지금 가진 개수 */
  quantity?: number;
  /** 지금까지 얻은 개수 */
  totalAcquired?: number;
  /** 처음 얻은 시각 (못 얻었으면 null) */
  acquiredAt?: string | null;
}

/** SnackCollectionResponseDTO — 목록 키가 꽃·표정과 달리 items */
export interface SnackCollectionResponse {
  collectedCount: number;
  totalCount: number;
  items: SnackCollectionItem[];
}

export interface CollectionApi {
  getFlowers: () => Promise<FlowerCollectionResponse>;
  getExpressions: () => Promise<ExpressionCollectionResponse>;
  getSnacks: () => Promise<SnackCollectionResponse>;
}

const realCollectionApi: CollectionApi = {
  getFlowers: () => apiRequest<FlowerCollectionResponse>('/myroom/collections/flowers'),
  getExpressions: () => apiRequest<ExpressionCollectionResponse>('/myroom/collections/expressions'),
  getSnacks: () => apiRequest<SnackCollectionResponse>('/myroom/collections/snacks'),
};

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';

export const collectionApi: CollectionApi = USE_MOCK ? mockCollectionApi : realCollectionApi;
