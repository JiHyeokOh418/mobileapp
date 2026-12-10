/**
 * 편의점 진열대 배치 계산.
 * 진열대 그림(assets/images/shop/shelf.png, 원본 design/store/shelf-metal-cel)을 크게 키워
 * 왼쪽 위만 화면에 보이게 놓는다 (오른쪽·아래는 화면 밖으로 잘림, 시안 design/store/시안.png).
 */

/** shelf.png 1x 측정값 (290×472 px) */
const SHELF_1X = {
  width: 290,
  height: 472,
  /** 위쪽 흰 간판 */
  signTop: 2,
  signBottom: 80,
  /** 칸(어두운 타공판) 안쪽 가로 범위 */
  innerLeft: 21,
  innerRight: 269,
  /** 칸 위 / 선반 턱 위 (y). 칸 74 + 턱 18 = 92 간격 */
  rows: [
    { top: 80, ledgeTop: 154 },
    { top: 172, ledgeTop: 246 },
    { top: 264, ledgeTop: 338 },
    { top: 356, ledgeTop: 430 },
  ],
  ledgeHeight: 18,
} as const;

/** 시안(360 폭) 기준: 진열대 왼쪽 60dp, 배율 1.54 */
const BASE_SCREEN_WIDTH = 360;
const BASE_LEFT = 60;
const BASE_SCALE = 1.54;
/** 짧은 화면에서도 3단 선반 턱 아래로 남길 여백 */
const BOTTOM_MARGIN = 16;
/** 상품 그림 최대 크기와, 칸 높이에 대한 최대 비율 */
const ITEM_MAX_SIZE = 72;
const ITEM_MAX_RATIO = 0.68;

export interface ShelfRow {
  /** 칸 위 (화면 좌표) */
  top: number;
  /** 선반 턱 위 = 상품이 올라가는 바닥 */
  ledgeTop: number;
  ledgeHeight: number;
}

export interface ShelfLayout {
  scale: number;
  /** 진열대 그림 위치·크기 (화면 좌표) */
  left: number;
  top: number;
  width: number;
  height: number;
  /** 간판 영역 (화면에 보이는 부분만) */
  sign: { left: number; top: number; width: number; height: number };
  rows: ShelfRow[];
  /** 칸 안쪽 중 화면에 보이는 가로 범위 */
  innerLeft: number;
  innerRight: number;
  itemSize: number;
}

/**
 * 화면 크기 → 진열대 배치.
 * - 배율 = 화면 폭 / 360 × 1.54. 짧은 화면에서는 3단 선반 턱까지 보이도록 줄인다
 * - top: 위쪽 버튼 줄 아래 (호출하는 쪽이 상단 인셋을 더해서 넘긴다)
 */
export function getShelfLayout(screenWidth: number, screenHeight: number, top: number): ShelfLayout {
  const wanted = (screenWidth / BASE_SCREEN_WIDTH) * BASE_SCALE;
  const thirdLedgeBottom = SHELF_1X.rows[2].ledgeTop + SHELF_1X.ledgeHeight;
  const fit = (screenHeight - top - BOTTOM_MARGIN) / thirdLedgeBottom;
  const scale = Math.min(wanted, fit);
  const left = (screenWidth * BASE_LEFT) / BASE_SCREEN_WIDTH;
  const s = (v: number) => v * scale;

  const innerLeft = left + s(SHELF_1X.innerLeft);
  const innerRight = Math.min(left + s(SHELF_1X.innerRight), screenWidth);

  return {
    scale,
    left,
    top,
    width: s(SHELF_1X.width),
    height: s(SHELF_1X.height),
    sign: {
      left: innerLeft,
      top: top + s(SHELF_1X.signTop),
      width: innerRight - innerLeft,
      height: s(SHELF_1X.signBottom - SHELF_1X.signTop),
    },
    rows: SHELF_1X.rows.map((row) => ({
      top: top + s(row.top),
      ledgeTop: top + s(row.ledgeTop),
      ledgeHeight: s(SHELF_1X.ledgeHeight),
    })),
    innerLeft,
    innerRight,
    itemSize: Math.min(ITEM_MAX_SIZE, s(SHELF_1X.rows[0].ledgeTop - SHELF_1X.rows[0].top) * ITEM_MAX_RATIO),
  };
}
