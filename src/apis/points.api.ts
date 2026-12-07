/**
 * 포인트 API (.claude/rule/backend_api.md [points] GET /points).
 */
import { apiRequest } from '@/apis/client';

/** PointSummaryResponseDTO */
export interface PointSummary {
  pointBalance: number;
  earnedToday: number;
  earnedThisMonth: number;
}

export interface PointsApi {
  getSummary: () => Promise<PointSummary>;
}

export const pointsApi: PointsApi = {
  getSummary: () => apiRequest<PointSummary>('/points'),
};
