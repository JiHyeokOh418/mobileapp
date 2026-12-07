import { useMutation, useQueryClient } from '@tanstack/react-query';

import { calendarApi, type ScheduleInput } from '@/apis/calendar.api';

export const CALENDAR_QUERY_KEY = ['calendar'] as const;

/** 개인 일정 등록·수정·삭제 (성공하면 캘린더 관련 캐시를 다시 불러온다) */
export function useSaveSchedule() {
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: CALENDAR_QUERY_KEY });
  return {
    create: useMutation({ mutationFn: calendarApi.create, onSuccess }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: number; input: ScheduleInput }) => calendarApi.update(id, input),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: calendarApi.remove, onSuccess }),
  };
}
