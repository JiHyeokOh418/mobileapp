/**
 * 포인트 API (.claude/rule/backend_api.md [points] GET /points, /points/histories).
 */
import { apiRequest } from '@/apis/client';

/** PointSummaryResponseDTO */
export interface PointSummary {
  pointBalance: number;
  earnedToday: number;
  earnedThisMonth: number;
}

export type PointHistoryTab = 'all' | 'earn' | 'spend';

export interface PointHistory {
  historyId: number;
  /** cancel = 사용 취소(되돌려 받음) */
  historyType: 'earn' | 'spend' | 'cancel';
  /** 얻음은 +, 씀·취소는 - 부호가 붙어서 온다 */
  amount: number;
  balanceAfter: number;
  reason: string | null;
  missionId: number | null;
  itemId: number | null;
  createdAt: string;
}

export interface PointHistoryPage {
  items: PointHistory[];
  /** 더 없으면 null */
  nextCursor: number | null;
}

export const POINT_HISTORY_PAGE_SIZE = 20;

export const pointsApi = {
  getSummary: () => apiRequest<PointSummary>('/points'),
  /** 최신순, 커서 방식 */
  getHistories: (type: PointHistoryTab, cursor?: number) =>
    apiRequest<PointHistoryPage>('/points/histories', { query: { type, cursor, size: POINT_HISTORY_PAGE_SIZE } }),
};
