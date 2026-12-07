import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { calendarApi, type CalendarSchedule, type ScheduleInput } from '@/apis/calendar.api';
import { shiftMonth, toDateKey, toMonthKey } from '@/lib/time';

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

const HOSPITAL_TYPES: CalendarSchedule['scheduleType'][] = ['counseling', 'appointment', 'exam'];

/**
 * 다가오는 병원 일정 1건 (없으면 null).
 * [가정] 전용 API 가 없어, 이번 달·다음 달 달력에서 오늘 이후 병원 방문이 있는 가장 가까운 날을 찾고 그날 일정에서 고른다.
 * ponytail: 다음 달까지만 찾는다. 더 먼 약속도 보여야 하면 일정 목록 API 가 필요하다
 */
export function useUpcomingHospitalVisit() {
  const now = new Date();
  const today = toDateKey(now);
  const thisMonth = toMonthKey(today);
  const months = [useCalendarMonth(thisMonth), useCalendarMonth(shiftMonth(thisMonth, 1))];
  const visitDay =
    months
      .flatMap((m) => m.data?.days ?? [])
      .filter((d) => d.hasHospitalVisit && d.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date))[0]?.date ?? null;
  const day = useCalendarDay(visitDay);
  const visit =
    day.data?.schedules
      .filter((s) => HOSPITAL_TYPES.includes(s.scheduleType) && new Date(s.startAt) >= now)
      .sort((a, b) => a.startAt.localeCompare(b.startAt))[0] ?? null;
  return { visit, isPending: months.some((m) => m.isPending) || (!!visitDay && day.isPending) };
}
