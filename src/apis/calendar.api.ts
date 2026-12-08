/**
 * 개인 일정 API (S13).
 * - 수정은 PUT 이지만 보낸 값만 바뀐다 (null 을 보내면 지움)
 * - 병원 일정(정기 상담·진료 예약·검사)은 editable=false 라 고칠 수 없다
 */
import { apiRequest } from '@/apis/client';

export interface CalendarSchedule {
  scheduleId: number;
  scheduleType: 'counseling' | 'appointment' | 'exam' | 'notice' | 'personal';
  title: string;
  memo: string | null;
  startAt: string;
  endAt: string | null;
  remindAt: string | null;
  appointmentId: number | null;
  editable: boolean;
}

export type MoodLevel = 'good' | 'neutral' | 'bad';

/** GET /calendar 의 하루 칸 */
export interface CalendarDaySummary {
  date: string;
  moodScore: number | null;
  moodLevel: MoodLevel | null;
  hasDiary: boolean;
  goalCompleted: number;
  goalTotal: number;
  hasHospitalVisit: boolean;
  scheduleCount: number;
}

export interface CalendarMonth {
  /** YYYY-MM */
  month: string;
  /** 서버 기준 오늘 YYYY-MM-DD */
  today: string;
  days: CalendarDaySummary[];
}

export interface CalendarGoal {
  missionId: number;
  name: string;
  description: string | null;
  rewardPoint: number;
  targetCount: number;
  progressCount: number;
  completed: boolean;
  completedAt: string | null;
}

/** GET /calendar/days/{day} */
export interface CalendarDayDetail {
  date: string;
  isToday: boolean;
  mood: { score: number; level: MoodLevel; tag: string | null } | null;
  goals: { completed: number; total: number; items: CalendarGoal[] };
  diary: { diaryId: number; preview: string; updatedAt: string | null } | null;
  schedules: CalendarSchedule[];
}

export interface ScheduleInput {
  /** 필수, 100자 */
  title: string;
  startAt: string;
  endAt: string | null;
  remindAt: string | null;
  /** 255자 */
  memo: string | null;
}

export const SCHEDULE_TITLE_MAX = 100;
export const SCHEDULE_MEMO_MAX = 255;

export const calendarApi = {
  /** 하루 일정 (S9 예약 시각 찾기에도 사용) */
  getMonth: (month: string) => apiRequest<CalendarMonth>('/calendar', { query: { month } }),
  getDay: (day: string) => apiRequest<CalendarDayDetail>(`/calendar/days/${day}`),
  /** 기간 일정 (start~end 포함, 최대 200일, 시작 시각순) */
  getSchedules: (start: string, end: string) =>
    apiRequest<CalendarSchedule[]>('/calendar/schedules', { query: { start, end } }),
  /** 다가오는 병원 일정 1건 (정기 상담·진료 예약·검사, 없으면 null) */
  getNextVisit: () => apiRequest<CalendarSchedule | null>('/calendar/schedules/next-visit'),
  create: (input: ScheduleInput) => apiRequest<CalendarSchedule>('/calendar/schedules', { method: 'POST', body: input }),
  update: (id: number, input: ScheduleInput) =>
    apiRequest<CalendarSchedule>(`/calendar/schedules/${id}`, { method: 'PUT', body: input }),
  remove: (id: number) => apiRequest<null>(`/calendar/schedules/${id}`, { method: 'DELETE' }),
};
