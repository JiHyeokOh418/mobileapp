/**
 * 캐릭터 API (.claude/rule/backend_api.md [myroom] GET /myroom/character, PUT 위치·이름).
 */
import { apiRequest } from '@/apis/client';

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
  /**
   * 캐릭터 위치 변경 (PUT /myroom/character/position). (x, y) 는 바닥 상자(footprint)의 왼쪽 위, 0~1 비율.
   * 바닥 밖이거나 가구와 겹치면 422 (detail 에 이유)
   */
  moveCharacter: (position: CharacterPosition) => Promise<CharacterPosition>;
  /** 캐릭터 이름 변경 (PUT /myroom/character/name). 앞뒤 공백을 지우고 1~8자, 아니면 422 */
  renameCharacter: (name: string) => Promise<CharacterResponse>;
}

export const characterApi: CharacterApi = {
  getCharacter: () => apiRequest<CharacterResponse>('/myroom/character'),
  moveCharacter: (position) =>
    apiRequest<CharacterPosition>('/myroom/character/position', { method: 'PUT', body: position }),
  renameCharacter: (name) => apiRequest<CharacterResponse>('/myroom/character/name', { method: 'PUT', body: { name } }),
};
