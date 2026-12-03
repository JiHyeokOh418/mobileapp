/**
 * 캐릭터 API (.claude/rule/backend_api.md [myroom] GET /myroom/character).
 * EXPO_PUBLIC_USE_MOCK_API 가 'false' 가 아니면 mock(src/mocks/character.ts)을 쓴다.
 */
import { apiRequest } from '@/apis/client';
import { mockCharacterApi } from '@/mocks/character';

/** FlowerSummaryResponseDTO */
export interface FlowerSummary {
  flowerId: number;
  flowerNo: number;
  name: string;
}

/** ExpressionSummaryResponseDTO */
export interface ExpressionSummary {
  expressionId: number;
  name: string;
  imageUrl?: string | null;
}

/** PositionResponseDTO (방 안 상대 좌표 0~1) */
export interface CharacterPosition {
  x: number;
  y: number;
}

/** CharacterResponseDTO */
export interface CharacterResponse {
  characterId: number;
  name?: string | null;
  level: number;
  exp: number;
  nextLevelExp: number;
  hunger: number;
  dirtiness: number;
  currentFlower?: FlowerSummary | null;
  mood?: ExpressionSummary | null;
  position?: CharacterPosition | null;
  footprintW: number;
  footprintH: number;
}

export interface CharacterApi {
  getCharacter: () => Promise<CharacterResponse>;
}

const realCharacterApi: CharacterApi = {
  getCharacter: () => apiRequest<CharacterResponse>('/myroom/character'),
};

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';

export const characterApi: CharacterApi = USE_MOCK ? mockCharacterApi : realCharacterApi;
