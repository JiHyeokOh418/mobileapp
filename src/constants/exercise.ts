/** 운동 기록(화면-11) 입력 값 (exercise_records: exercise_type 30자, memo 255자) */
export const EXERCISE_TYPE_MAX = 30;
export const EXERCISE_MEMO_MAX = 255;
/** 직접 입력하는 운동 시간(분) 최대 자릿수 */
export const EXERCISE_MINUTES_DIGITS = 3;

export const EXERCISE_TYPES = ['산책', '스트레칭', '요가', '달리기', '자전거'] as const;
export const EXERCISE_DURATIONS = [
  { minutes: 10, label: '10분' },
  { minutes: 20, label: '20분' },
  { minutes: 30, label: '30분' },
  { minutes: 60, label: '1시간' },
] as const;
