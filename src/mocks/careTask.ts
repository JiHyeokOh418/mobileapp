/**
 * 일일목표 mock — careTask.api.ts 의 CareTaskApi 와 같은 모양(TodayCareTaskResponseDTO)으로 응답한다.
 * 목표 목록은 DB missions 시드(daily_goal 5개 + 모두 완료 보너스)와 같다. 일일 접속만 완료된 상태.
 */
import type { CareTaskApi, TodayCareTask } from '@/apis/careTask.api';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const todayCareTask: TodayCareTask = {
  today: '2026-12-03',
  missions: [
    {
      missionId: 1,
      name: '일일 접속',
      description: '오늘도 마음이를 만나러 와 주었어요',
      category: 'habit',
      rewardPoint: 10,
      isCompleted: true,
      completedAt: '2026-12-03T09:00:00+09:00',
    },
    {
      missionId: 2,
      name: '마음이와 대화하기',
      description: '마음이에게 오늘 이야기를 들려주세요',
      category: 'mind',
      rewardPoint: 30,
      isCompleted: false,
      completedAt: null,
    },
    {
      missionId: 3,
      name: '마음 기록',
      description: '오늘 마음 날씨를 남겨요',
      category: 'mind',
      rewardPoint: 20,
      isCompleted: false,
      completedAt: null,
    },
    {
      missionId: 4,
      name: '한 줄 일기 쓰기',
      description: '한 줄만 써도 충분해요',
      category: 'mind',
      rewardPoint: 15,
      isCompleted: false,
      completedAt: null,
    },
    {
      missionId: 5,
      name: '마음이와 놀아주기',
      description: '마이룸에서 마음이와 놀아 주세요',
      category: 'habit',
      rewardPoint: 15,
      isCompleted: false,
      completedAt: null,
    },
  ],
  completedCount: 1,
  totalCount: 5,
  bonusPoint: 30,
  bonusReceived: false,
  earnedToday: 10,
};

export const mockCareTaskApi: CareTaskApi = {
  getToday: async () => {
    await delay(200);
    return todayCareTask;
  },
};
