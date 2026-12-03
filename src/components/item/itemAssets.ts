import type { ImageSourcePropType } from 'react-native';

/**
 * 아이템 에셋 (고정 id → 이미지). 에셋은 모두 앱에 들어 있고, 백엔드 아이템 id 와 1:1 로 맞춘다.
 * - 1, 2 는 기본 씻기기 / 기본 먹이기 아이템: 아이템 사용 처리만 있고 상점에는 표시하지 않는다.
 * - 3 ~ 18 은 계절 간식 (계절마다 4개). 이미지는 design/seasonal_snacks_32px 목업이라 정식 에셋이 오면 교체.
 * 이름·계절·해금 레벨·배고픔 회복량 등 데이터는 백엔드 응답을 쓴다 (여기엔 이미지만).
 */

export const BASIC_ITEM_IDS = {
  wash: 1,
  feed: 2,
} as const;

const BASIC_ITEM_ID_SET: ReadonlySet<number> = new Set(Object.values(BASIC_ITEM_IDS));

/** 기본 씻기기·먹이기 아이템인지 (상점·가방 목록에서 제외할 때 사용) */
export const isBasicItem = (itemId: number) => BASIC_ITEM_ID_SET.has(itemId);

const ITEM_IMAGES: Partial<Record<number, ImageSourcePropType>> = {
  // 봄
  3: require('@/assets/images/snacks/snack_01.png'), // 딸기
  4: require('@/assets/images/snacks/snack_02.png'), // 화전
  5: require('@/assets/images/snacks/snack_03.png'), // 쑥떡
  6: require('@/assets/images/snacks/snack_04.png'), // 벚꽃빵
  // 여름
  7: require('@/assets/images/snacks/snack_05.png'), // 수박화채
  8: require('@/assets/images/snacks/snack_06.png'), // 빙수
  9: require('@/assets/images/snacks/snack_07.png'), // 옥수수
  10: require('@/assets/images/snacks/snack_08.png'), // 아이스크림
  // 가을
  11: require('@/assets/images/snacks/snack_09.png'), // 군밤
  12: require('@/assets/images/snacks/snack_10.png'), // 홍시
  13: require('@/assets/images/snacks/snack_11.png'), // 사과
  14: require('@/assets/images/snacks/snack_12.png'), // 호박죽
  // 겨울
  15: require('@/assets/images/snacks/snack_13.png'), // 붕어빵
  16: require('@/assets/images/snacks/snack_14.png'), // 호떡
  17: require('@/assets/images/snacks/snack_15.png'), // 군고구마
  18: require('@/assets/images/snacks/snack_16.png'), // 찐빵
  // TODO: 기본 아이템(1, 2)·가구 에셋이 들어오면 추가
};

/** 아이템 이미지. 에셋이 아직 없으면 null (placeholder 표시) */
export const getItemImage = (itemId: number): ImageSourcePropType | null => ITEM_IMAGES[itemId] ?? null;
