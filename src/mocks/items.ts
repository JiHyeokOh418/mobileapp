/**
 * 아이템 mock 단일 소스 — 아이템 마스터(백엔드 아이템 테이블 대응) + 내 보유 현황.
 * 상점(mocks/shop.ts)과 가방(mocks/bag.ts)이 모두 이 데이터로 응답을 만들고, 구매하면 보유 현황이 바뀌어 양쪽에 반영된다.
 * id 는 백엔드 고정 id 와 같다 (이미지는 components/item/itemAssets.ts 에서 id 로 찾는다).
 * 앱이 켜져 있는 동안만 메모리에 유지된다.
 */
import type { ItemCategory, ItemOwnershipType, Season } from '@/apis/shop.api';

/** 지금 계절 / 계정 레벨 (상점 응답의 season, accountLevel) */
export const MOCK_CURRENT_SEASON: Season = 'winter';
/** 서버 계정 레벨은 1~10 (USER_LEVEL_EXP) */
export const MOCK_ACCOUNT_LEVEL = 3;

export interface MockItem {
  itemId: number;
  name: string;
  category: ItemCategory;
  ownershipType: ItemOwnershipType;
  price: number;
  description: string | null;
  season: Season;
  unlockLevel: number | null;
  /** 배고픔 회복량 (간식, 목업은 일괄 25) */
  hungerRestore: number | null;
  /** 청결 회복량 (씻기기 아이템, 목업은 일괄 25) */
  dirtinessRestore: number | null;
  footprintW: number | null;
  footprintH: number | null;
}

const MOCK_HUNGER_RESTORE = 25;
const MOCK_DIRTINESS_RESTORE = 25;
const SNACK_DESCRIPTION = '마음이에게 주면 배고픔이 채워져요';
/** 계절마다 4개: 가격·해금 레벨은 임시값 (계정 Lv.27 기준 → 4번째 간식이 잠김) */
const SNACK_PRICES = [30, 15, 20, 40];
const SNACK_UNLOCK_LEVELS: (number | null)[] = [null, null, 10, 30];

function snack(itemId: number, name: string, season: Season, indexInSeason: number): MockItem {
  return {
    itemId,
    name,
    category: 'snack',
    ownershipType: 'stackable',
    price: SNACK_PRICES[indexInSeason],
    description: SNACK_DESCRIPTION,
    season,
    unlockLevel: SNACK_UNLOCK_LEVELS[indexInSeason],
    hungerRestore: MOCK_HUNGER_RESTORE,
    dirtinessRestore: null,
    footprintW: null,
    footprintH: null,
  };
}

function furniture(
  itemId: number,
  name: string,
  price: number,
  description: string,
  [footprintW, footprintH]: [number, number],
  unlockLevel: number | null = null,
): MockItem {
  return {
    itemId,
    name,
    category: 'furniture',
    ownershipType: 'unique',
    price,
    description,
    season: 'common',
    unlockLevel,
    hungerRestore: null,
    dirtinessRestore: null,
    footprintW,
    footprintH,
  };
}

export const MOCK_ITEMS: readonly MockItem[] = [
  // 기본 씻기기·먹이기 (id 1, 2): 아이템 처리만 있고 상점·가방에는 표시하지 않는다
  {
    itemId: 1,
    name: '기본 씻기기',
    category: 'care',
    ownershipType: 'stackable',
    price: 0,
    description: null,
    season: 'common',
    unlockLevel: null,
    hungerRestore: null,
    dirtinessRestore: MOCK_DIRTINESS_RESTORE,
    footprintW: null,
    footprintH: null,
  },
  {
    itemId: 2,
    name: '기본 먹이기',
    category: 'snack',
    ownershipType: 'stackable',
    price: 0,
    description: null,
    season: 'common',
    unlockLevel: null,
    hungerRestore: MOCK_HUNGER_RESTORE,
    dirtinessRestore: null,
    footprintW: null,
    footprintH: null,
  },

  // 계절 간식 (id 3 ~ 18, 계절마다 4개)
  snack(3, '딸기', 'spring', 0),
  snack(4, '화전', 'spring', 1),
  snack(5, '쑥떡', 'spring', 2),
  snack(6, '벚꽃빵', 'spring', 3),
  snack(7, '수박화채', 'summer', 0),
  snack(8, '빙수', 'summer', 1),
  snack(9, '옥수수', 'summer', 2),
  snack(10, '아이스크림', 'summer', 3),
  snack(11, '군밤', 'autumn', 0),
  snack(12, '홍시', 'autumn', 1),
  snack(13, '사과', 'autumn', 2),
  snack(14, '호박죽', 'autumn', 3),
  snack(15, '붕어빵', 'winter', 0),
  snack(16, '호떡', 'winter', 1),
  snack(17, '군고구마', 'winter', 2),
  snack(18, '찐빵', 'winter', 3),

  // 가구 (unique). TODO: 백엔드 가구 id 가 정해지면 맞출 것 (지금은 임시 101~)
  furniture(101, '소파', 300, '마음이가 편히 쉴 수 있어요', [120, 60]),
  furniture(102, '테이블', 200, '방 가운데 두기 좋은 작은 테이블', [80, 60]),
  furniture(103, '스탠드 조명', 250, '방을 은은하게 밝혀 줘요', [40, 40]),
  furniture(104, '러그', 400, '바닥을 포근하게 꾸며요', [160, 100], 30),
];

/** 내 보유 수량 (itemId → 개수). 지난 계절에 산 간식(군밤·사과)도 가방에 남아 있는 상태 */
const inventory = new Map<number, number>([
  [1, 1],
  [2, 1],
  [11, 1],
  [13, 2],
  [15, 2],
  [16, 3],
  [101, 1],
]);

/** 한 번이라도 얻은 기록 (간식 도감용, itemId → 누적 개수·처음 얻은 시각). 다 써서 가방에서 빠져도 남는다 */
const acquisitions = new Map<number, { totalAcquired: number; acquiredAt: string }>([
  [3, { totalAcquired: 2, acquiredAt: '2026-04-12T10:00:00+09:00' }], // 딸기: 다 먹어서 가방엔 없음
  [7, { totalAcquired: 1, acquiredAt: '2026-07-20T10:00:00+09:00' }], // 수박화채: 다 먹어서 가방엔 없음
  [11, { totalAcquired: 1, acquiredAt: '2026-10-03T10:00:00+09:00' }],
  [13, { totalAcquired: 2, acquiredAt: '2026-10-25T10:00:00+09:00' }],
  [15, { totalAcquired: 2, acquiredAt: '2026-12-01T10:00:00+09:00' }],
  [16, { totalAcquired: 3, acquiredAt: '2026-12-02T10:00:00+09:00' }],
]);

export const getAcquisition = (itemId: number) => acquisitions.get(itemId) ?? null;

export const getMockItem = (itemId: number) => MOCK_ITEMS.find((item) => item.itemId === itemId);

export const getOwnedQuantity = (itemId: number) => inventory.get(itemId) ?? 0;

export const isLevelLocked = (item: MockItem) => (item.unlockLevel ?? 0) > MOCK_ACCOUNT_LEVEL;

/** 사용한 아이템을 가방에서 뺀다. 0개가 되면 보유 목록에서 지운다 */
export function removeFromInventory(itemId: number, quantity: number) {
  const next = getOwnedQuantity(itemId) - quantity;
  if (next > 0) inventory.set(itemId, next);
  else inventory.delete(itemId);
}

/** 구매한 아이템을 가방에 넣는다 */
export function addToInventory(itemId: number, quantity: number) {
  inventory.set(itemId, getOwnedQuantity(itemId) + quantity);
  const prev = acquisitions.get(itemId);
  acquisitions.set(itemId, {
    totalAcquired: (prev?.totalAcquired ?? 0) + quantity,
    acquiredAt: prev?.acquiredAt ?? new Date().toISOString(),
  });
}
