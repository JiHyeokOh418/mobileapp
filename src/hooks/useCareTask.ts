import { useQuery } from '@tanstack/react-query';

import { careTaskApi } from '@/apis/careTask.api';

export const TODAY_CARE_TASK_QUERY_KEY = ['care-tasks', 'today'] as const;

/**
 * 오늘의 일일목표 (GET /care-tasks/today).
 * 미션을 완료시키는 기능(놀아주기 등)에서 TODAY_CARE_TASK_QUERY_KEY 를 갱신하면 홈에 반영된다.
 * @param enabled false 면 조회를 미룬다 (홈은 일일 접속 완료를 위해 /users/me 응답 뒤에 조회)
 */
export function useTodayCareTasks(enabled = true) {
  return useQuery({ queryKey: TODAY_CARE_TASK_QUERY_KEY, queryFn: careTaskApi.getToday, enabled });
}
