import type { Emotion, WeatherId } from '@/constants/mypage';

/**
 * 09·10 마음 돌아보기 mock (PNG 값 그대로).
 * 주간(11/16~22)과 월간 달력은 같은 날씨 데이터를 쓴다.
 */

export const REVIEW_TODAY = '2026-11-22';
export const REVIEW_YEAR = 2026;
export const REVIEW_MONTH = 11;

/** 2026년 11월 기록한 날의 마음 날씨 (15일) */
export const weatherByDate: Record<string, WeatherId> = {
  '2026-11-01': 'partly',
  '2026-11-03': 'clear',
  '2026-11-04': 'clear',
  '2026-11-06': 'cloudy',
  '2026-11-07': 'partly',
  '2026-11-09': 'clear',
  '2026-11-10': 'sunny',
  '2026-11-12': 'clear',
  '2026-11-13': 'partly',
  '2026-11-16': 'clear',
  '2026-11-18': 'partly',
  '2026-11-19': 'sunny',
  '2026-11-20': 'cloudy',
  '2026-11-21': 'clear',
  '2026-11-22': 'clear',
};

/** 이번 주 (월 → 일) */
export const weekDates = [
  '2026-11-16',
  '2026-11-17',
  '2026-11-18',
  '2026-11-19',
  '2026-11-20',
  '2026-11-21',
  '2026-11-22',
];
export const weekRangeLabel = '11월 16일 – 22일';

export const weekSummary = {
  caption: '이번 주 마음',
  title: "이번 주엔 '평온'을 자주 느꼈어요",
  body: '맑은 날도 흐린 날도\n모두 소중한 기록이에요',
  footnote: '기록한 날을 바탕으로 정리했어요',
};

export const monthSummary = {
  caption: '11월 마음',
  title: '여러 마음 날씨가 지나간\n한 달이었어요',
  body: '어떤 날이든 들여다본 것만으로\n충분해요',
  footnote: '기록한 15일을 바탕으로 정리했어요',
};

export const weekHighlight = '목요일엔 마음 날씨가 화창했어요';

/** 자주 느낀 마음 (일수) */
export const weekEmotionCounts: { emotion: Emotion; days: number }[] = [
  { emotion: '평온', days: 3 },
  { emotion: '감사', days: 1 },
  { emotion: '피곤', days: 1 },
  { emotion: '기쁨', days: 1 },
];

export const weekInsight = {
  title: '산책한 날엔 마음 날씨가 맑았어요',
  desc: '산책한 3일은 모두 맑거나 화창했어요',
  note: '참고용이에요. 원인을 뜻하지는 않아요',
};

/** 이번 주 기록 목록 (최신순) */
export const weekRecords: { date: string; weather: WeatherId; emotion: Emotion; summary: string }[] = [
  { date: '2026-11-22', weather: 'clear', emotion: '평온', summary: '산책하고 나니 마음이 가벼워졌어요' },
  { date: '2026-11-21', weather: 'clear', emotion: '감사', summary: '마음이랑 오래 이야기했어요' },
  { date: '2026-11-20', weather: 'cloudy', emotion: '피곤', summary: '잠을 잘 못 자서 몸이 무거웠어요' },
];
