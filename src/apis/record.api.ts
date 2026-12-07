/**
 * 마음 기록(기분)·일기·마음 돌아보기 API.
 * - 기분 점수 moodScore 1~5 = 마음 날씨(비 와요 ~ 화창해요), moodTag 는 감정 10개 중 하나
 * - 하루에 기분 기록 1건, 일기 1건
 */
import { apiRequest } from '@/apis/client';
import type { Page } from '@/apis/page';
import type { Emotion } from '@/constants/mypage';

export interface MoodRecord {
  emotionId: number;
  /** YYYY-MM-DD */
  recordDate: string;
  moodScore: number;
  moodTag: Emotion | null;
  memo: string | null;
  isShared: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface MoodRecordInput {
  moodScore: number;
  moodTag: Emotion | null;
  memo: string | null;
}

export interface MoodDayDetail {
  record: MoodRecord | null;
  /** 그날 완료한 일일목표 이름 */
  doneMissions: string[];
}

export interface Diary {
  diaryId: number;
  /** YYYY-MM-DD */
  diaryDate: string;
  content: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface ReflectionDay {
  day: string;
  moodScore: number | null;
  moodTag: string | null;
  memo: string | null;
}

export interface WeekReflection {
  start: string;
  end: string;
  recordedDays: number;
  topTag: string | null;
  headline: string;
  subMessage: string;
  /** 월~일 7칸 */
  days: ReflectionDay[];
  bestDay: ReflectionDay | null;
  tagCounts: { tag: string; count: number }[];
  /** 기록한 날 (최신순) */
  records: ReflectionDay[];
}

export interface MonthReflection {
  month: string;
  recordedDays: number;
  headline: string;
  subMessage: string;
  days: ReflectionDay[];
  weatherCounts: { good: number; neutral: number; bad: number };
}

export const moodApi = {
  /** 오늘 기록이 없으면 null */
  today: () => apiRequest<MoodRecord | null>('/mood-records/today'),
  day: (day: string) => apiRequest<MoodDayDetail>(`/mood-records/days/${day}`),
  create: (input: MoodRecordInput & { recordDate?: string }) =>
    apiRequest<MoodRecord>('/mood-records', { method: 'POST', body: input }),
  update: (id: number, input: Partial<MoodRecordInput> & { isShared?: boolean }) =>
    apiRequest<MoodRecord>(`/mood-records/${id}`, { method: 'PATCH', body: input }),
  remove: (id: number) => apiRequest<null>(`/mood-records/${id}`, { method: 'DELETE' }),
};

export const diaryApi = {
  // ponytail: 한 달 최대 31건이라 limit 31 한 번으로 받는다
  month: (month: string) => apiRequest<Page<Diary>>('/diaries', { query: { month, offset: 0, limit: 31 } }),
  create: (diaryDate: string, content: string) =>
    apiRequest<Diary>('/diaries', { method: 'POST', body: { diaryDate, content } }),
  update: (id: number, content: string) => apiRequest<Diary>(`/diaries/${id}`, { method: 'PATCH', body: { content } }),
  remove: (id: number) => apiRequest<null>(`/diaries/${id}`, { method: 'DELETE' }),
};

export const reflectionApi = {
  week: (date: string) => apiRequest<WeekReflection>('/reflections/week', { query: { date } }),
  month: (month: string) => apiRequest<MonthReflection>('/reflections/month', { query: { month } }),
};
