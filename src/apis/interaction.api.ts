/**
 * 캐릭터 상호작용 API (.claude/rule/backend_api.md [myroom] POST /myroom/interactions/use-item).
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

export interface InteractionApi {
  /** 400 이면 detail 에 "아직 배고프지 않아요" 같은 안내 문구가 온다 (ApiError.detail) */
  useItem: (request: ItemUseRequest) => Promise<InteractionResponse>;
}

const realInteractionApi: InteractionApi = {
  useItem: (request) =>
    apiRequest<InteractionResponse>('/myroom/interactions/use-item', { method: 'POST', body: request }),
};

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';

export const interactionApi: InteractionApi = USE_MOCK ? mockInteractionApi : realInteractionApi;
