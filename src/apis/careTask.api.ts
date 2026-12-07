/**
 * 일일목표 API (.claude/rule/backend_api.md [care-tasks] GET /care-tasks/today).
 * 완료 처리는 서버가 각 기능(접속·상담·마음 기록·일기·놀아주기)에서 자동으로 하므로 조회만 있다.
 */
import { apiRequest } from '@/apis/client';

/** 서버가 id 로 자동 완료하는 미션 (backapp app/enums/mission_enum.py) */
export const MISSION_ID = { login: 1, chat: 2, emotion: 3, diary: 4, play: 5 } as const;

export type MissionCategory = 'body' | 'habit' | 'mind';

/** CareTaskItemResponseDTO */
export interface CareTaskItem {
  missionId: number;
  name: string;
  description: string | null;
  category: MissionCategory | null;
  rewardPoint: number;
  isCompleted: boolean;
  /** 오늘 완료한 시각 (ISO). 미완료면 null */
  completedAt: string | null;
}

/** TodayCareTaskResponseDTO */
export interface TodayCareTask {
  /** YYYY-MM-DD (KST) */
  today: string;
  /** 표시 순서(sort_order)대로. 모두 완료 보너스는 들어 있지 않다 */
  missions: CareTaskItem[];
  completedCount: number;
  totalCount: number;
  /** 모두 완료 보너스 포인트. 보너스 미션이 없으면 null */
  bonusPoint: number | null;
  bonusReceived: boolean;
  /** 오늘 모은 포인트 (미션·보너스 등 오늘 적립 합계) */
  earnedToday: number;
}

export interface CareTaskApi {
  getToday: () => Promise<TodayCareTask>;
}

export const careTaskApi: CareTaskApi = {
  getToday: () => apiRequest<TodayCareTask>('/care-tasks/today'),
};
