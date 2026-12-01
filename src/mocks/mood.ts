import type { ImageSourcePropType } from 'react-native';

/**
 * 기분 기록 mock (04 캘린더 PNG 값 그대로).
 * 날짜 키는 'YYYY-MM-DD' — /record/emotion/[date] 경로 파라미터와 같은 형식.
 */

export type MoodLevel = 'good' | 'normal' | 'low';

export const MOOD_FACES: Record<MoodLevel, { label: string; image: ImageSourcePropType }> = {
  good: { label: '기분 좋음', image: require('@/assets/images/mypage/face-good.png') },
  normal: { label: '기분 중간', image: require('@/assets/images/mypage/face-normal.png') },
  low: { label: '기분 별로', image: require('@/assets/images/mypage/face-low.png') },
};

/** 04 캘린더 기준 '오늘' */
export const CALENDAR_TODAY = '2026-11-18';

export const moodByDate: Record<string, MoodLevel> = {
  '2026-11-01': 'normal',
  '2026-11-02': 'low',
  '2026-11-03': 'low',
  '2026-11-05': 'normal',
  '2026-11-06': 'good',
  '2026-11-07': 'good',
  '2026-11-09': 'normal',
  '2026-11-10': 'low',
  '2026-11-11': 'low',
  '2026-11-12': 'normal',
  '2026-11-13': 'good',
  '2026-11-14': 'good',
  '2026-11-16': 'good',
  '2026-11-17': 'normal',
  '2026-11-18': 'good',
};

export const hospitalDates = new Set(['2026-11-07', '2026-11-21']);

export interface DailyGoal {
  id: string;
  title: string;
  desc: string;
  done: boolean;
}

/** 04 하단 '오늘' 목표 */
export const todayGoals: DailyGoal[] = [
  { id: 'walk', title: '산책 10분', desc: '햇볕 쬐며 가볍게 걷기', done: true },
  { id: 'water', title: '물 6잔 마시기', desc: '6잔 / 6잔', done: true },
  { id: 'diary', title: '마음 일기 써보기', desc: '한 줄만 써도 충분해요', done: false },
];

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** 'YYYY-MM-DD' → '11월 18일 (수)' */
export function formatDateLabel(dateKey: string) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return `${m}월 ${d}일 (${WEEKDAYS[new Date(y, m - 1, d).getDay()]})`;
}
