import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { calendarApi, type ScheduleInput } from '@/apis/calendar.api';

export const CALENDAR_QUERY_KEY = ['calendar'] as const;

/** 한 달 달력 칸 (month: YYYY-MM) */
export function useCalendarMonth(month: string, enabled = true) {
  return useQuery({ queryKey: [...CALENDAR_QUERY_KEY, 'month', month], queryFn: () => calendarApi.getMonth(month), enabled });
}

/** 하루 상세: 기분·목표·일기·일정 (day: YYYY-MM-DD) */
export function useCalendarDay(day: string | null) {
  return useQuery({
    queryKey: [...CALENDAR_QUERY_KEY, 'day', day],
    queryFn: () => calendarApi.getDay(day!),
    enabled: !!day,
  });
}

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
