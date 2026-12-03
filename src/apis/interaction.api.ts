/**
 * 캐릭터 상호작용 API (.claude/rule/backend_api.md [myroom] POST /myroom/interactions/use-item, /play).
 * EXPO_PUBLIC_USE_MOCK_API 가 'false' 가 아니면 mock(src/mocks/interaction.ts)을 쓴다.
 */
import type { FlowerSummary } from '@/apis/character.api';
import { apiRequest } from '@/apis/client';
import { mockInteractionApi } from '@/mocks/interaction';

/** ItemUseCreateDTO */
export interface ItemUseRequest {
  itemId: number;
}

/** InteractionResponseDTO */
export interface InteractionResponse {
  actionType: string;
  expGained: number;
  /** 사용 후 배고픔 (높을수록 배고픔) */
  hunger: number;
  /** 사용 후 더러움 (높을수록 더러움) */
  dirtiness: number;
  accountLevel: number;
  accountExp: number;
  accountLevelUp: boolean;
  characterLevel: number;
  characterExp: number;
  growth: string;
  bloomedFlowerId?: number | null;
  bloomedFlowerNo?: number | null;
  newFlowerRegistered?: boolean;
  currentFlower?: FlowerSummary | null;
  /** 사용한 아이템의 남은 개수 */
  remainingQuantity?: number | null;
  playCountToday?: number | null;
}

/**
 * 놀아주기 하루 횟수 (결과 화면 "n / 3" 표시용).
 * 제한 검증은 서버가 한다 — 앱은 이 값으로 막지 않고, 초과하면 서버의 400 문구를 그대로 보여 준다.
 */
export const PLAY_DAILY_LIMIT = 3;

export interface InteractionApi {
  /** 400 이면 detail 에 "아직 배고프지 않아요" 같은 안내 문구가 온다 (ApiError.detail) */
  useItem: (request: ItemUseRequest) => Promise<InteractionResponse>;
  /** 놀아주기 (아이템 없음, 하루 횟수 제한은 서버 검증). 응답의 playCountToday 가 오늘 놀아준 횟수 */
  play: () => Promise<InteractionResponse>;
}

const realInteractionApi: InteractionApi = {
  useItem: (request) =>
    apiRequest<InteractionResponse>('/myroom/interactions/use-item', { method: 'POST', body: request }),
  play: () => apiRequest<InteractionResponse>('/myroom/interactions/play', { method: 'POST' }),
};

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';

export const interactionApi: InteractionApi = USE_MOCK ? mockInteractionApi : realInteractionApi;
