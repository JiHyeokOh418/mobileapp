import { getExpressionId } from './characterAssets';

/**
 * 캐릭터 표정 변화 규칙 (앱에서만 정한다. 서버의 오늘의 기분·표정 도감은 그대로).
 *
 * 우선순위: 반응(터치·돌봄·가끔 섞기) > 상태(배고픔·꼬질함) > 밤 > 오늘의 기분
 */

/** 배고픔·꼬질함이 이 값 이상이면 상태 표정 (화면의 포만감·청결도 30 이하) */
const STATUS_THRESHOLD = 70;
/** 졸린 표정을 보이는 시간 (0시 ~ 5시 59분) */
const NIGHT_END_HOUR = 6;

export interface ExpressionState {
  /** 서버가 정한 오늘의 기분 표정 id */
  moodExpressionId: number;
  /** 불러오기 전이면 undefined (상태 표정 없이 오늘의 기분) */
  hunger?: number;
  dirtiness?: number;
  /** 지금 시각 (0~23) */
  hour: number;
}

export interface BaseExpression {
  expressionId: number;
  /** 오늘의 기분 그대로일 때만 가끔 다른 표정을 섞는다 (배고프거나 밤이면 그 표정을 유지) */
  canBlend: boolean;
}

/** 지금 보여 줄 기본 표정 */
export function getBaseExpression({ moodExpressionId, hunger, dirtiness, hour }: ExpressionState): BaseExpression {
  if (hunger !== undefined && hunger >= STATUS_THRESHOLD) return { expressionId: getExpressionId('sad'), canBlend: false };
  if (dirtiness !== undefined && dirtiness >= STATUS_THRESHOLD) {
    return { expressionId: getExpressionId('annoyed'), canBlend: false };
  }
  if (hour < NIGHT_END_HOUR) return { expressionId: getExpressionId('sleepy'), canBlend: false };
  return { expressionId: moodExpressionId, canBlend: true };
}

/** 잠깐 보이는 표정 순서 (표정 id, 보이는 시간 ms) */
export type ReactionStep = readonly [expressionId: number, durationMs: number];

/**
 * 반응 표정
 * - touch: 캐릭터를 누름 → 놀람 → 활짝 웃음
 * - cared: 먹이기·씻기기·놀아주기 뒤 처음 볼 때 → 기쁨 → 편안
 */
export const REACTIONS = {
  touch: [
    [getExpressionId('surprised'), 600],
    [getExpressionId('laugh'), 1400],
  ],
  cared: [
    [getExpressionId('happy'), 1800],
    [getExpressionId('content'), 1200],
  ],
} as const satisfies Record<string, readonly ReactionStep[]>;

export type ReactionKind = keyof typeof REACTIONS;

/** 가만히 있을 때 가끔 섞는 표정과 간격 */
export const BLEND_EXPRESSION_IDS = [getExpressionId('happy'), getExpressionId('content')] as const;
export const BLEND_DURATION_MS = 1600;
export const BLEND_INTERVAL_MIN_MS = 20000;
export const BLEND_INTERVAL_MAX_MS = 40000;
