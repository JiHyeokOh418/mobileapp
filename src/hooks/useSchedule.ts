import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { calendarApi, type ScheduleInput } from '@/apis/calendar.api';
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

/** 다가오는 병원 일정 1건 (정기 상담·진료 예약·검사, 없으면 null): GET /calendar/schedules/next-visit */
export function useUpcomingHospitalVisit() {
  const query = useQuery({ queryKey: [...CALENDAR_QUERY_KEY, 'next-visit'], queryFn: calendarApi.getNextVisit });
  return { visit: query.data ?? null, isPending: query.isPending };
}

/** 일정 화면(화면-20) 조회 범위: 지난 3개월 1일 ~ 앞으로 2개월 말일 (서버 최대 200일 안) */
const SCHEDULE_UPCOMING_MONTHS = 3; // 이번 달 + 다음 2개월
const SCHEDULE_PAST_MONTHS = 3; // 지난 3개월 (+ 이번 달의 지난 날)

/**
 * 일정 화면 목록: 기간 일정(GET /calendar/schedules)을 한 번에 받는다.
 * 캘린더 키 아래에 두어 일정 추가·수정·삭제 때 캘린더와 함께 다시 불러온다.
 * - upcoming: 지금 이후 시작, 빠른 순 / past: 지금 이전 시작, 최근 순
 */
export function useScheduleList() {
  const thisMonth = toMonthKey(new Date());
  const start = `${shiftMonth(thisMonth, -SCHEDULE_PAST_MONTHS)}-01`;
  const end = toDateKey(new Date(Number(thisMonth.slice(0, 4)), Number(thisMonth.slice(5, 7)) - 1 + SCHEDULE_UPCOMING_MONTHS, 0));
  const query = useQuery({
    queryKey: [...CALENDAR_QUERY_KEY, 'schedules', start, end],
    queryFn: () => calendarApi.getSchedules(start, end),
  });

  const now = new Date();
  const all = query.data ?? [];
  const upcoming = all.filter((s) => new Date(s.startAt) >= now);
  const past = all.filter((s) => new Date(s.startAt) < now).reverse();
  return {
    upcoming,
    past,
    /** [가정] 다음 진료: 다가오는 일정 중 진료 예약(appointment) 가장 빠른 것 */
    nextVisit: upcoming.find((s) => s.scheduleType === 'appointment') ?? null,
    isPending: query.isPending,
    isError: query.isError,
    refetch: () => void query.refetch(),
  };
}
