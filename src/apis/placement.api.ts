/**
 * 마이룸 가구 배치 API ([myroom] GET /myroom/placements, PUT /myroom/placements).
 * 좌표는 바닥을 1×1 로 본 비율이고, (x, y) 는 바닥 판정 상자(footprint)의 왼쪽 위다.
 * 서버가 바닥 범위·다른 가구·캐릭터와의 겹침을 검증하고, 문제가 있으면 422 (detail 에 이유).
 */
import { apiRequest } from '@/apis/client';

/** PlacementResponseDTO */
export interface Placement {
  itemId: number;
  name: string;
  imageUrl?: string | null;
  x: number;
  y: number;
  footprintW: number;
  footprintH: number;
}

/** PlacementListResponseDTO */
export interface PlacementListResponse {
  placements: Placement[];
}

/** PlacementUpdateDTO (처음 놓기와 위치 변경 공용) */
export interface PlacementRequest {
  itemId: number;
  x: number;
  y: number;
}

export interface PlacementApi {
  getPlacements: () => Promise<PlacementListResponse>;
  place: (request: PlacementRequest) => Promise<Placement>;
  /** 배치 해제 (DELETE /myroom/placements/{item_id}). 가방 아이템은 그대로, 놓여 있지 않으면 404 */
  remove: (itemId: number) => Promise<void>;
}

export const placementApi: PlacementApi = {
  getPlacements: () => apiRequest<PlacementListResponse>('/myroom/placements'),
  place: (request) => apiRequest<Placement>('/myroom/placements', { method: 'PUT', body: request }),
  remove: async (itemId) => {
    await apiRequest<null>(`/myroom/placements/${itemId}`, { method: 'DELETE' });
  },
};
