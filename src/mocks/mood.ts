import type { ImageSourcePropType } from 'react-native';

import type { Emotion, WeatherId } from '@/constants/mypage';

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

/* ── 마음 기록 (05~08) ── */

export interface MoodRecord {
  weather: WeatherId;
  emotion: Emotion | null;
  note: string;
  /** 기록 시각 표시용 (예: '오후 9:10'). 모르면 빈 문자열 */
  time: string;
}

export const NOTE_MAX = 255;

/**
 * 05 오늘의 작은 돌봄 기준 '오늘'의 기록.
 * null 로 바꾸면 06 쉬는 날 상태가 된다.
 */
export const todayMoodRecord: MoodRecord | null = {
  weather: 'clear',
  emotion: '평온',
  note: '산책하고 나니 마음이 가벼워졌어요',
  time: '오후 9:10',
};

export interface MoodRecordDetail extends MoodRecord {
  /** 이날 한 돌봄 */
  cares: string[];
  shareWithDoctor: boolean;
}

/**
 * 08 기분 기록 상세. 11/20 은 08 PNG 값, 11/21·22 는 09 이번 주 기록 PNG 값으로 채움(시각·돌봄은 PNG 에 없어 비움).
 * 없는 날짜는 '기록 없음' 으로 표시
 */
export const moodRecordDetails: Record<string, MoodRecordDetail> = {
  '2026-11-22': {
    weather: 'clear',
    emotion: '평온',
    note: '산책하고 나니 마음이 가벼워졌어요',
    time: '오후 9:10',
    cares: [],
    shareWithDoctor: false,
  },
  '2026-11-21': {
    weather: 'clear',
    emotion: '감사',
    note: '마음이랑 오래 이야기했어요',
    time: '',
    cares: [],
    shareWithDoctor: false,
  },
  '2026-11-20': {
    weather: 'cloudy',
    emotion: '피곤',
    note: '잠을 잘 못 자서 하루 종일 몸이 무거웠어요. 그래도 저녁엔 마음이랑 조금 이야기했어요.',
    time: '오후 9:12',
    cares: ['건강 챙기기', '마음이와 대화'],
    shareWithDoctor: true,
  },
};
