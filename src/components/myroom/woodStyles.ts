import { colors } from '@/theme';

/**
 * 마이룸 나무판 UI 스타일 모음 (나무판·크림 타일·이름표·알약·버튼).
 * 그라데이션·안쪽 그림자는 className 으로 줄 수 없어 RN 내장 backgroundImage / boxShadow 로 전달한다.
 * 색은 모두 tokens.js 의 room-* 토큰에서 가져온다.
 */

const vertical = (top: string, bottom: string) => `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`;

/* ---------- 그라데이션 ---------- */
const WOOD_GRADIENT = vertical(colors['room-wood-top'], colors['room-wood-bottom']);
const TILE_GRADIENT = vertical(colors['room-tile-top'], colors['room-tile-bottom']);
const TILE_ON_GRADIENT = vertical(colors['room-tile-on-top'], colors['room-tile-on-bottom']);
const GREEN_GRADIENT = vertical(colors['room-btn-green-top'], colors['room-btn-green-bottom']);

/* ---------- 나무판 ---------- */
/** 나무판 윗면 빛 */
const WOOD_TOP_LIGHT = 'inset 0px 3px 0px rgba(255, 255, 255, 0.25)';

export const WOOD_STYLE = {
  /** 아래에서 올라오는 돌봄 시트 (위쪽으로 그림자) */
  sheet: { backgroundImage: WOOD_GRADIENT, boxShadow: `${WOOD_TOP_LIGHT}, 0px -4px 12px rgba(60, 30, 10, 0.25)` },
  /** 가운데 결과·확인 창 테두리 (아래로 짙은 그림자) */
  frame: { backgroundImage: WOOD_GRADIENT, boxShadow: `${WOOD_TOP_LIGHT}, 0px 8px 20px rgba(0, 0, 0, 0.35)` },
  /** 위에서 내려오는 배너 테두리 (frame 보다 옅은 그림자) */
  banner: { backgroundImage: WOOD_GRADIENT, boxShadow: `${WOOD_TOP_LIGHT}, 0px 6px 14px rgba(60, 30, 10, 0.3)` },
} as const;

/* ---------- 크림 카드·정보 칸 ---------- */
/** 나무판 안쪽 크림색 카드 (위 하이라이트 + 아래 두께) */
export const CREAM_CARD_SHADOW = `inset 0px 3px 0px rgba(255, 255, 255, 0.8), inset 0px -3px 0px ${colors['room-tile-shade']}`;
/** 움푹 들어간 정보 칸 */
export const INFO_BOX_SHADOW = 'inset 0px 2px 3px rgba(110, 67, 34, 0.18)';

/* ---------- 크림 타일 ---------- */
export const TILE_STYLE = {
  /** 돌봄 버튼 타일 (기본) */
  care: {
    backgroundImage: TILE_GRADIENT,
    boxShadow: `inset 0px 3px 0px rgba(255, 255, 255, 0.7), inset 0px -5px 0px ${colors['room-tile-shade']}, 0px 2px 0px ${colors['room-tile-line']}`,
  },
  /** 돌봄 버튼 타일 (가방 열림 = 노란색) */
  careOn: {
    backgroundImage: TILE_ON_GRADIENT,
    boxShadow: `inset 0px 3px 0px rgba(255, 255, 255, 0.7), inset 0px -5px 0px ${colors['room-tile-on-shade']}, 0px 2px 0px ${colors['room-tile-line']}`,
  },
  /** 가방 아이템 칸 */
  slot: { backgroundImage: TILE_GRADIENT, boxShadow: `inset 0px -4px 0px ${colors['room-tile-shade']}` },
  /** 결과·확인 창의 아이템 그림 칸 */
  item: {
    backgroundImage: TILE_GRADIENT,
    boxShadow: `inset 0px -4px 0px ${colors['room-tile-shade']}, 0px 3px 0px ${colors['room-tile-line']}`,
  },
  /** 노란 강조 알약 (포인트 획득 등) */
  highlightPill: {
    backgroundImage: TILE_ON_GRADIENT,
    boxShadow: `inset 0px 2px 0px rgba(255, 255, 255, 0.6), inset 0px -3px 0px ${colors['room-tile-on-shade']}`,
  },
} as const;

/* ---------- 액자 ---------- */
/** 노란 동그라미 액자 (결과 창 위로 걸쳐 나오는 아이콘, 배너의 마음이) */
export const BURST_STYLE = {
  backgroundImage: `radial-gradient(circle, ${colors['room-burst-center']} 0%, ${colors['room-burst-edge']} 100%)`,
  boxShadow: `0px 4px 0px ${colors['room-tile-line']}`,
} as const;

/* ---------- 버튼 ---------- */
export const ROOM_BUTTON_STYLE = {
  primary: {
    backgroundImage: GREEN_GRADIENT,
    boxShadow: `inset 0px 3px 0px rgba(255, 255, 255, 0.45), inset 0px -4px 0px ${colors['room-btn-green-shade']}, 0px 3px 0px ${colors['room-tile-line']}`,
  },
  secondary: {
    backgroundImage: TILE_GRADIENT,
    boxShadow: `inset 0px 3px 0px rgba(255, 255, 255, 0.45), inset 0px -4px 0px ${colors['room-tile-shade']}, 0px 3px 0px ${colors['room-tile-line']}`,
  },
} as const;

/* ---------- 상단 HUD ---------- */
/** 크림색 알약 (레벨·포인트 HUD) */
export const PILL_STYLE = {
  backgroundImage: vertical(colors['room-pill-top'], colors['room-pill-bottom']),
  boxShadow: 'inset 0px 2px 3px rgba(0, 0, 0, 0.1), 0px 2px 4px rgba(60, 30, 10, 0.25)',
} as const;
/** 오른쪽 반투명 탭 테두리·그림자 (바깥 옅은 회색 선 + 아래 그림자) */
export const EDGE_TAB_SHADOW = '0px 0px 0px 1px rgba(120, 110, 100, 0.25), -2px 3px 8px rgba(60, 30, 10, 0.18)';

/* ---------- 이름표 ---------- */
/** 이중 테두리 갈색 이름표: 바깥 그림자 / 안쪽 그라데이션 */
export const PLATE_STYLE = {
  outer: { boxShadow: '0px 2px 3px rgba(0, 0, 0, 0.3)' },
  inner: { backgroundImage: vertical(colors['room-plate-top'], colors['room-plate-bottom']) },
} as const;
