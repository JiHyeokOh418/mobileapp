/**
 * 포인트 API (.claude/rule/backend_api.md [points] GET /points).
 * EXPO_PUBLIC_USE_MOCK_API 가 'false' 가 아니면 mock(src/mocks/points.ts)을 쓴다.
 */
import { apiRequest } from '@/apis/client';
import { mockPointsApi } from '@/mocks/points';

/** PointSummaryResponseDTO */
export interface PointSummary {
  pointBalance: number;
  earnedToday: number;
  earnedThisMonth: number;
}

export interface PointsApi {
  getSummary: () => Promise<PointSummary>;
}

const realPointsApi: PointsApi = {
  getSummary: () => apiRequest<PointSummary>('/points'),
};

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';

export const pointsApi: PointsApi = USE_MOCK ? mockPointsApi : realPointsApi;
