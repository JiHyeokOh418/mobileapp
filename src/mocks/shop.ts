/**
 * 포인트샵 mock (백엔드 로그인 연결 전까지 사용).
 * shop.api.ts 의 ShopApi 와 같은 모양으로 응답한다. 실제 GET /myroom/shop 처럼 모든 계절·기본 아이템까지 전부 내려주고,
 * 표시할 상품은 앱에서 거른다.
 * - 아이템·보유 수량: mocks/items.ts (가방과 공용)
 * - 보유 포인트: mocks/points.ts (홈·마이룸과 공용)
 */
import { ApiError } from '@/apis/client';
import type { ShopApi, ShopItem } from '@/apis/shop.api';
import {
  addToInventory,
  getMockItem,
  getOwnedQuantity,
  isLevelLocked,
  MOCK_ACCOUNT_LEVEL,
  MOCK_CURRENT_SEASON,
  MOCK_ITEMS,
  type MockItem,
} from '@/mocks/items';
import { getMockPointBalance, spendMockPoints } from '@/mocks/points';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** 구매 수량 범위 (PurchaseCreateDTO.quantity) */
export const PURCHASE_QUANTITY_MIN = 1;
export const PURCHASE_QUANTITY_MAX = 99;

function toShopItem(item: MockItem): ShopItem {
  const ownedQuantity = getOwnedQuantity(item.itemId);
  return {
    itemId: item.itemId,
    name: item.name,
    category: item.category,
    ownershipType: item.ownershipType,
    price: item.price,
    description: item.description,
    season: item.season,
    unlockLevel: item.unlockLevel,
    footprintW: item.footprintW,
    footprintH: item.footprintH,
    locked: isLevelLocked(item),
    owned: ownedQuantity > 0,
    ownedQuantity,
    hungerRestore: item.hungerRestore,
    dirtinessRestore: item.dirtinessRestore,
  };
}

export const mockShopApi: ShopApi = {
  getShop: async () => {
    await delay(300);
    return {
      season: MOCK_CURRENT_SEASON,
      accountLevel: MOCK_ACCOUNT_LEVEL,
      pointBalance: getMockPointBalance(),
      items: MOCK_ITEMS.map(toShopItem),
    };
  },

  purchase: async ({ itemId, quantity = 1 }) => {
    await delay(500);
    const item = getMockItem(itemId);
    if (!item) throw new ApiError(404, '존재하지 않는 아이템입니다.');
    if (isLevelLocked(item)) throw new ApiError(400, '아직 구매할 수 없는 아이템입니다.');
    if (quantity < PURCHASE_QUANTITY_MIN || quantity > PURCHASE_QUANTITY_MAX) {
      throw new ApiError(422, '구매 수량이 올바르지 않습니다.');
    }
    if (item.ownershipType === 'unique' && (getOwnedQuantity(itemId) > 0 || quantity !== 1)) {
      throw new ApiError(409, '이미 가지고 있는 아이템입니다.');
    }

    const spentPoint = item.price * quantity;
    if (!spendMockPoints(spentPoint)) throw new ApiError(400, '포인트가 부족합니다.');
    addToInventory(itemId, quantity);

    return { itemId, quantity, spentPoint, pointBalance: getMockPointBalance() };
  },
};
