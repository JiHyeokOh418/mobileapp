import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { sleepApi, type SleepRecordInput } from '@/apis/sleep.api';

export const SLEEP_QUERY_KEY = ['sleep-records'] as const;

/** 수면 기록 목록 (최근 순) */
export function useSleepRecords() {
  return useQuery({ queryKey: SLEEP_QUERY_KEY, queryFn: sleepApi.list });
}

/** 등록·수정·삭제 (성공하면 목록을 다시 불러온다) */
export function useSaveSleep() {
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: SLEEP_QUERY_KEY });
  return {
    create: useMutation({ mutationFn: sleepApi.create, onSuccess }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: number; input: Partial<SleepRecordInput> }) => sleepApi.update(id, input),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: sleepApi.remove, onSuccess }),
  };
}
