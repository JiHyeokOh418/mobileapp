/**
 * 포인트 mock — 앱 전체 보유 포인트의 단일 소스 (홈·마이룸·포인트샵이 모두 여기 값을 쓴다).
 * points.api.ts 의 PointsApi 와 같은 모양으로 응답하고, 상점 구매(mocks/shop.ts)가 spendMockPoints 로 차감한다.
 * 앱이 켜져 있는 동안만 메모리에 유지된다.
 */
import type { PointsApi, PointSummary } from '@/apis/points.api';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let summary: PointSummary = {
  pointBalance: 1240,
  earnedToday: 10,
  earnedThisMonth: 860,
};

export const getMockPointBalance = () => summary.pointBalance;

/** 포인트 차감. 잔액이 모자라면 false 를 돌려주고 차감하지 않는다 */
export function spendMockPoints(amount: number): boolean {
  if (amount > summary.pointBalance) return false;
  summary = { ...summary, pointBalance: summary.pointBalance - amount };
  return true;
}

export const mockPointsApi: PointsApi = {
  getSummary: async () => {
    await delay(200);
    return summary;
  },
};
