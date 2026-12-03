/**
 * 마이룸 상점 API (.claude/rule/backend_api.md [myroom] GET /myroom/shop, POST /myroom/shop/purchase).
 * EXPO_PUBLIC_USE_MOCK_API 가 'false' 가 아니면 mock(src/mocks/shop.ts)을 쓴다.
 */
import { apiRequest } from '@/apis/client';
import { mockShopApi } from '@/mocks/shop';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter' | 'common';
export type ItemCategory = 'furniture' | 'background' | 'snack' | 'care';
export type ItemOwnershipType = 'unique' | 'stackable';

export interface ShopItem {
  itemId: number;
  name: string;
  category: ItemCategory;
  /** unique = 하나만 가질 수 있음(가구), stackable = 여러 개(간식) */
  ownershipType: ItemOwnershipType;
  price: number;
  imageUrl?: string | null;
  description?: string | null;
  season?: Season | null;
  unlockLevel?: number | null;
  footprintW?: number | null;
  footprintH?: number | null;
  locked: boolean;
  owned: boolean;
  /** TODO(backend): 현재 스펙에 없음. "가진 2개" 표시용 보유 개수 — 필드 추가 협의 필요 */
  ownedQuantity?: number | null;
  /** 사용했을 때 배고픔 회복량 (간식) */
  hungerRestore?: number | null;
  /** 사용했을 때 청결 회복량 (씻기기 아이템) */
  dirtinessRestore?: number | null;
}

export interface ShopResponse {
  /** 지금 계절. items 에는 모든 계절 상품이 오고, 앱은 이 계절(+ common)만 보여 준다 */
  season: Season;
  /** 계정 레벨. unlockLevel 이 이보다 높은 상품은 잠김(블러) 처리 */
  accountLevel: number;
  pointBalance: number;
  items: ShopItem[];
}

export interface PurchaseRequest {
  itemId: number;
  /** 1 ~ 99, 기본 1 */
  quantity?: number;
}

export interface PurchaseResponse {
  itemId: number;
  quantity: number;
  spentPoint: number;
  pointBalance: number;
}

export interface ShopApi {
  getShop: () => Promise<ShopResponse>;
  purchase: (request: PurchaseRequest) => Promise<PurchaseResponse>;
}

const realShopApi: ShopApi = {
  getShop: () => apiRequest<ShopResponse>('/myroom/shop'),
  purchase: (request) => apiRequest<PurchaseResponse>('/myroom/shop/purchase', { method: 'POST', body: request }),
};

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';

export const shopApi: ShopApi = USE_MOCK ? mockShopApi : realShopApi;
