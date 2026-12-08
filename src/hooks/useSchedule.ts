import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';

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

/** [가정] 일정 화면(화면-20) 조회 범위 (기간 목록 API 가 없어 달 단위로 모은다) */
export const SCHEDULE_UPCOMING_MONTHS = 3; // 이번 달 + 다음 2개월
export const SCHEDULE_PAST_MONTHS = 3; // 지난 3개월 (+ 이번 달의 지난 날)

/**
 * 일정 화면 목록: 달력(GET /calendar)에서 일정 있는 날만 골라 하루 상세(GET /calendar/days/{day})를 합친다.
 * 같은 캐시 키를 써서 일정 추가·수정·삭제 때 캘린더와 함께 다시 불러온다.
 * - upcoming: 지금 이후 시작, 빠른 순 / past: 지금 이전 시작, 최근 순
 */
export function useScheduleList() {
  const thisMonth = toMonthKey(new Date());
  const monthKeys = Array.from({ length: SCHEDULE_PAST_MONTHS + SCHEDULE_UPCOMING_MONTHS }, (_, i) =>
    shiftMonth(thisMonth, i - SCHEDULE_PAST_MONTHS),
  );
  const months = useQueries({
    queries: monthKeys.map((m) => ({ queryKey: [...CALENDAR_QUERY_KEY, 'month', m], queryFn: () => calendarApi.getMonth(m) })),
  });
  const dayKeys = months.flatMap((m) => m.data?.days ?? []).filter((d) => d.scheduleCount > 0).map((d) => d.date);
  const days = useQueries({
    queries: dayKeys.map((d) => ({ queryKey: [...CALENDAR_QUERY_KEY, 'day', d], queryFn: () => calendarApi.getDay(d) })),
  });

  const now = new Date();
  // 여러 날 일정은 날마다 들어 있으므로 scheduleId 로 한 번만 남긴다
  const all = [...new Map(days.flatMap((d) => d.data?.schedules ?? []).map((s) => [s.scheduleId, s])).values()];
  const upcoming = all.filter((s) => new Date(s.startAt) >= now).sort((a, b) => a.startAt.localeCompare(b.startAt));
  const past = all.filter((s) => new Date(s.startAt) < now).sort((a, b) => b.startAt.localeCompare(a.startAt));
  const queries = [...months, ...days];
  return {
    upcoming,
    past,
    /** [가정] 다음 진료: 다가오는 일정 중 진료 예약(appointment) 가장 빠른 것 */
    nextVisit: upcoming.find((s) => s.scheduleType === 'appointment') ?? null,
    isPending: queries.some((q) => q.isPending),
    isError: queries.some((q) => q.isError),
    refetch: () => queries.filter((q) => q.isError).forEach((q) => void q.refetch()),
  };
}

/**
 * 한 달 일정 목록 (캘린더 띠지용).
 * [가정] 달력 응답(GET /calendar)에는 날짜별 일정 개수(scheduleCount)만 있어서,
 * 일정이 있는 날만 골라 하루 상세(GET /calendar/days/{day})의 schedules 를 모은다.
 * 같은 캐시 키를 써서 일정 추가·수정·삭제 때 달력과 함께 다시 불러온다.
 * 참고: 일정 있는 날 수만큼 요청이 나간다. 백엔드가 달력 응답에 일정 목록을 넣어 주면 이 훅 안쪽만 바꾸면 된다
 */
export function useMonthSchedules(month: string) {
  const monthQuery = useCalendarMonth(month);
  const dayKeys = monthQuery.data?.days.filter((d) => d.scheduleCount > 0).map((d) => d.date) ?? [];
  const days = useQueries({
    queries: dayKeys.map((d) => ({ queryKey: [...CALENDAR_QUERY_KEY, 'day', d], queryFn: () => calendarApi.getDay(d) })),
  });

  // 여러 날에 걸친 일정이 날마다 들어 있어도 한 번만 남긴다
  const byId = new Map<number, CalendarSchedule>();
  days.forEach((d) => d.data?.schedules.forEach((s) => byId.set(s.scheduleId, s)));
  const schedules = [...byId.values()].sort((a, b) => a.startAt.localeCompare(b.startAt));

  return {
    schedules,
    isPending: monthQuery.isPending || days.some((d) => d.isPending),
    isError: monthQuery.isError || days.some((d) => d.isError),
  };
}
