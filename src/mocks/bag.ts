/**
 * 가방 mock (백엔드 로그인 연결 전까지 사용).
 * bag.api.ts 의 BagApi 와 같은 모양으로 응답한다. 아이템·보유 수량은 mocks/items.ts (상점과 공용)라서
 * 상점에서 산 아이템이 바로 가방에 들어온다.
 */
import type { BagApi, BagItem } from '@/apis/bag.api';
import { getOwnedQuantity, MOCK_ITEMS } from '@/mocks/items';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockBagApi: BagApi = {
  getBag: async () => {
    await delay(200);
    const items: BagItem[] = MOCK_ITEMS.filter((item) => getOwnedQuantity(item.itemId) > 0).map((item) => ({
      itemId: item.itemId,
      name: item.name,
      category: item.category,
      description: item.description,
      quantity: getOwnedQuantity(item.itemId),
      footprintW: item.footprintW,
      footprintH: item.footprintH,
      // TODO: 가구 배치 기능이 생기면 배치 상태 반영
      placed: false,
      season: item.season,
      hungerRestore: item.hungerRestore,
      dirtinessRestore: item.dirtinessRestore,
    }));
    return { items };
  },
};
