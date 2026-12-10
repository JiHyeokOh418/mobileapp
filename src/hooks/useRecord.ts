import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { diaryApi, moodApi, reflectionApi, type MoodRecordInput } from '@/apis/record.api';
import { TODAY_CARE_TASK_QUERY_KEY } from '@/hooks/useCareTask';
import { checkPointGain } from '@/lib/pointGain';
import { ME_QUERY_KEY } from '@/hooks/useMe';
import { POINT_SUMMARY_QUERY_KEY } from '@/hooks/usePoints';
import { CALENDAR_QUERY_KEY } from '@/hooks/useSchedule';

export const MOOD_QUERY_KEY = ['mood-records'] as const;
export const DIARY_QUERY_KEY = ['diaries'] as const;
export const REFLECTION_QUERY_KEY = ['reflections'] as const;

/**
 * 기분 기록·일기를 바꾸면 달력·돌아보기, 그리고 서버가 자동 완료하는 일일목표·포인트도 바뀐다
 * (마음 기록·일기 쓰기 미션)
 */
function invalidateRecordViews(queryClient: QueryClient) {
  for (const queryKey of [
    MOOD_QUERY_KEY,
    DIARY_QUERY_KEY,
    REFLECTION_QUERY_KEY,
    CALENDAR_QUERY_KEY,
    TODAY_CARE_TASK_QUERY_KEY,
    POINT_SUMMARY_QUERY_KEY,
    ME_QUERY_KEY,
  ]) {
    void queryClient.invalidateQueries({ queryKey });
  }
}

/** 오늘 기분 기록 (없으면 null) */
export function useTodayMood() {
  return useQuery({ queryKey: [...MOOD_QUERY_KEY, 'today'], queryFn: moodApi.today });
}

/** 날짜별 기분 기록 + 그날 한 돌봄 */
export function useMoodDay(day: string) {
  return useQuery({ queryKey: [...MOOD_QUERY_KEY, 'day', day], queryFn: () => moodApi.day(day), enabled: !!day });
}

/** 기분 기록 저장: id 가 있으면 고치기, 없으면 새로 (recordDate 없으면 오늘) */
export function useSaveMood() {
  const queryClient = useQueryClient();
  const onSuccess = () => invalidateRecordViews(queryClient);
  return {
    save: useMutation({
      mutationFn: ({
        id,
        input,
        recordDate,
      }: {
        id?: number;
        /** 새로 쓸 때는 moodScore 가 있어야 한다. 고칠 때는 보낸 값만 바뀐다 (isShared 포함) */
        input: Partial<MoodRecordInput> & { isShared?: boolean };
        recordDate?: string;
      }) => (id ? moodApi.update(id, input) : moodApi.create({ ...(input as MoodRecordInput), recordDate })),
      onSuccess: () => {
        onSuccess();
        // 오늘 기록이면 서버가 '마음 기록' 일일목표를 달성시킨다 → 포인트 획득 배너
        void checkPointGain();
      },
    }),
    remove: useMutation({ mutationFn: moodApi.remove, onSuccess }),
  };
}

/** 한 달 일기 (최신순) */
export function useDiaryMonth(month: string) {
  return useQuery({ queryKey: [...DIARY_QUERY_KEY, month], queryFn: () => diaryApi.month(month), enabled: !!month });
}

export function useSaveDiary() {
  const queryClient = useQueryClient();
  const onSuccess = () => invalidateRecordViews(queryClient);
  return {
    create: useMutation({
      mutationFn: ({ date, content }: { date: string; content: string }) => diaryApi.create(date, content),
      onSuccess: () => {
        onSuccess();
        // 오늘 일기면 서버가 '한 줄 일기 쓰기' 일일목표를 달성시킨다 → 포인트 획득 배너
        void checkPointGain();
      },
    }),
    update: useMutation({
      mutationFn: ({ id, content }: { id: number; content: string }) => diaryApi.update(id, content),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: diaryApi.remove, onSuccess }),
  };
}

export function useWeekReflection(date: string, enabled = true) {
  return useQuery({ queryKey: [...REFLECTION_QUERY_KEY, 'week', date], queryFn: () => reflectionApi.week(date), enabled });
}

export function useMonthReflection(month: string, enabled = true) {
  return useQuery({
    queryKey: [...REFLECTION_QUERY_KEY, 'month', month],
    queryFn: () => reflectionApi.month(month),
    enabled,
  });
}
