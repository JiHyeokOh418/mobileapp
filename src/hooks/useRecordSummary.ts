import { scoreToWeather } from '@/constants/mypage';
import type { RecordBookId } from '@/constants/record';
import { useDiaryMonth, useTodayMood } from '@/hooks/useRecord';
import { useScheduleList } from '@/hooks/useSchedule';
import { useSleepRecords } from '@/hooks/useSleep';
import { formatDuration, toDate, toDateKey, toMonthKey } from '@/lib/time';

/** 노트 아래 한 줄: "오늘 맑아요" 처럼 앞말(prefix) + 강조 값(value) */
export interface RecordBookStatus {
  prefix: string;
  value: string;
  /** 오늘 기록을 마쳤는지 (캘린더는 다가오는 일정이 있는지) */
  done: boolean;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** 일정 날짜까지 남은 날 → "오늘" / "D-3" */
function dDayLabel(startAt: string, todayKey: string): string {
  const days = Math.round((toDate(toDateKey(startAt)).getTime() - toDate(todayKey).getTime()) / DAY_MS);
  return days <= 0 ? '오늘' : `D-${days}`;
}

/**
 * 기록 탭 노트 책장에 보여 줄 오늘 상태.
 * 새 API 없이 기존 훅을 모은다 (같은 캐시 키라 각 기록 화면과 함께 다시 불러온다).
 * - 마음 날씨: 오늘 기분 기록 → 날씨 이름 (맑아요 등)
 * - 수면: 일어난 날(recordDate)이 오늘인 기록 = 어젯밤 잠
 * - 일기: 이번 달 일기 중 오늘 날짜가 있는지
 * - 캘린더: 지금 이후 가장 빠른 일정
 */
export function useRecordSummary() {
  const todayKey = toDateKey(new Date());

  const mood = useTodayMood();
  const sleep = useSleepRecords();
  const diary = useDiaryMonth(toMonthKey(todayKey));
  const schedules = useScheduleList();

  const todayMood = mood.data ?? null;
  const lastNight = sleep.data?.items.find((r) => r.recordDate === todayKey) ?? null;
  const wroteDiary = diary.data?.items.some((d) => d.diaryDate === todayKey) ?? false;
  const nextSchedule = schedules.upcoming[0] ?? null;

  // 불러오는 중에는 "미기록" 대신 "-" 를 보여 깜빡임을 줄인다
  const loadingValue = '-';

  const status: Record<RecordBookId, RecordBookStatus> = {
    mood: {
      prefix: '오늘',
      value: mood.isPending ? loadingValue : todayMood ? scoreToWeather(todayMood.moodScore).label : '미기록',
      done: !!todayMood,
    },
    sleep: {
      prefix: '어젯밤',
      value: sleep.isPending ? loadingValue : lastNight ? formatDuration(lastNight.sleepMinutes) : '미기록',
      done: !!lastNight,
    },
    diary: {
      prefix: '오늘',
      value: diary.isPending ? loadingValue : wroteDiary ? '작성 완료' : '미작성',
      done: wroteDiary,
    },
    calendar: nextSchedule
      ? { prefix: dDayLabel(nextSchedule.startAt, todayKey), value: nextSchedule.title, done: true }
      : { prefix: '', value: schedules.isPending ? loadingValue : '예정된 일정 없음', done: false },
  };

  /** 오늘 기록 수 (캘린더는 기록이 아니라서 뺀다) */
  const doneCount = [status.mood, status.sleep, status.diary].filter((s) => s.done).length;

  return { status, doneCount, totalCount: 3 };
}
