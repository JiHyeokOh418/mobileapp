/**
 * 가방 API (.claude/rule/backend_api.md [myroom] GET /myroom/bag).
 */
import { apiRequest } from '@/apis/client';
import type { ItemCategory, Season } from '@/apis/shop.api';

/** BagItemResponseDTO */
export interface BagItem {
  itemId: number;
  name: string;
  category: ItemCategory;
  imageUrl?: string | null;
  description?: string | null;
  quantity: number;
  footprintW?: number | null;
  footprintH?: number | null;
  /** 가구가 방에 배치돼 있는지 */
  placed: boolean;
  /** 계절 배지용 (common·null 이면 배지 없음) */
  season?: Season | null;
  /** 사용했을 때 배고픔 회복량 (간식) */
  hungerRestore?: number | null;
  /** 사용했을 때 청결 회복량 (씻기기 아이템) */
  dirtinessRestore?: number | null;
}

/** BagResponseDTO */
export interface BagResponse {
  items: BagItem[];
}

export interface BagApi {
  getBag: () => Promise<BagResponse>;
}

export const bagApi: BagApi = {
  getBag: () => apiRequest<BagResponse>('/myroom/bag'),
};
