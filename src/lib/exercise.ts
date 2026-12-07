/** 운동 기록(화면-11) 계산. scripts/check-logic.mjs 에서 node 로 바로 돌리려고 다른 모듈을 import 하지 않는다 */

export interface ExerciseRecord {
  id: number;
  /** YYYY-MM-DD */
  recordDate: string;
  exerciseType: string;
  durationMinutes: number | null;
  memo: string | null;
}

/** 하루 기록 요약: 횟수, 시간 합계(시간 있는 기록만, 모두 없으면 null), 종류(중복 없이) */
export function summarizeExercises(records: Pick<ExerciseRecord, 'exerciseType' | 'durationMinutes'>[]) {
  const timed = records.filter((r) => r.durationMinutes != null);
  return {
    count: records.length,
    minutes: timed.length ? timed.reduce((s, r) => s + r.durationMinutes!, 0) : null,
    types: [...new Set(records.map((r) => r.exerciseType))],
  };
}
