/** 수면 기록(S3) 계산: 입력한 시각을 실제 잠든·일어난 시각으로 바꾸기, 이번 주 막대 */
// scripts/check-logic.mjs 에서 node 로 바로 돌리려고 다른 모듈을 import 하지 않는다
const pad = (n: number) => String(n).padStart(2, '0');
const toDateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const at = (day: Date, time: Date) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate(), time.getHours(), time.getMinutes());

/**
 * 일어난 날 + 잠든 시각 + 일어난 시각 → 실제 시각.
 * - 잠든 시각이 일어난 시각보다 이르면 같은 날 (오전 12:20 → 오전 7:00, 낮잠)
 * - 늦으면서 오후면 전날 밤에 잔 것 (오후 11:40 → 오전 7:00)
 * - 늦으면서 오전이면 순서가 틀린 입력 → null (오전 7:30 → 오전 7:00)
 */
export function resolveSleep(wakeDay: Date, sleepTime: Date, wakeTime: Date): { sleepAt: Date; wakeAt: Date } | null {
  const wakeAt = at(wakeDay, wakeTime);
  let sleepAt = at(wakeDay, sleepTime);
  if (sleepAt >= wakeAt) {
    if (sleepTime.getHours() < 12) return null;
    sleepAt = new Date(sleepAt.getFullYear(), sleepAt.getMonth(), sleepAt.getDate() - 1, sleepAt.getHours(), sleepAt.getMinutes());
  }
  return { sleepAt, wakeAt };
}

/** 새 기록의 기본 "일어난 날": 오늘 그 시각이 아직 오지 않았으면(예: 오전 7시 전) 어제 */
export function defaultWakeDay(wakeTime: Date, now = new Date()): Date {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return at(today, wakeTime) > now ? new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1) : today;
}

export const minutesBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 60000);

const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'] as const;

/** 이번 주(월~일) 막대. minutes 가 null 이면 기록 없는 날 */
export function weekBars(records: { recordDate: string; sleepMinutes: number }[], today = new Date()) {
  const byDate = new Map(records.map((r) => [r.recordDate, r.sleepMinutes]));
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));
  const bars = DAY_LABELS.map((label, i) => {
    const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const key = toDateKey(day);
    return { key, label, minutes: byDate.get(key) ?? null, isToday: key === toDateKey(today) };
  });
  const recorded = bars.filter((b) => b.minutes != null).map((b) => b.minutes!);
  const avg = recorded.length ? Math.round(recorded.reduce((s, m) => s + m, 0) / recorded.length) : null;
  return { bars, avg };
}
