/** 시간 표시 유틸 (기기 로컬 시간 기준) */

/** 두 자리 숫자 (7 → "07") */
export const pad = (value: number) => String(value).padStart(2, '0');

/** "09:21" */
export function formatClock(iso: string): string {
  const date = new Date(iso);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "오전 9:12" */
export function formatMeridiemTime(iso: string | Date): string {
  const date = new Date(iso);
  const hours = date.getHours();
  const meridiem = hours < 12 ? '오전' : '오후';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${meridiem} ${hour12}:${pad(date.getMinutes())}`;
}

/** 오늘이면 "오늘 오전 9:12", 아니면 "11월 3일 오전 9:12" */
export function formatDayTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
  const day = isToday ? '오늘' : `${date.getMonth() + 1}월 ${date.getDate()}일`;
  return `${day} ${formatMeridiemTime(iso)}`;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

/** "12월 9일 (수)" — 요일은 날짜에서 계산. "2026-12-09" 같은 날짜만 문자열은 로컬 자정으로 본다 */
export function formatDate(value: string | Date): string {
  const date = toDate(value);
  return `${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAYS[date.getDay()]})`;
}

/** "12월 9일 (수) 오후 2:00" */
export function formatDateTime(value: string | Date): string {
  return `${formatDate(value)} ${formatMeridiemTime(toDate(value))}`;
}

/** 분 → "7시간 20분" / "40분" / "7시간" */
export function formatDuration(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h === 0) return `${rest}분`;
  return rest === 0 ? `${h}시간` : `${h}시간 ${rest}분`;
}

/** 로컬 날짜 키 "2026-12-09" */
export function toDateKey(value: string | Date): string {
  const date = toDate(value);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** 같은 로컬 날짜인지 */
export function isSameDay(a: string | Date, b: string | Date): boolean {
  return toDateKey(a) === toDateKey(b);
}

/** Date 또는 문자열을 Date 로. 날짜만 있는 "YYYY-MM-DD" 는 UTC 가 아니라 로컬 자정으로 해석 */
export function toDate(value: string | Date): Date {
  if (value instanceof Date) return value;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
}

/** 그 날짜가 있는 주의 월~일 날짜 키 7개 */
export function weekDateKeys(value: string | Date): string[] {
  const date = toDate(value);
  const monday = date.getDate() - ((date.getDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, i) => toDateKey(new Date(date.getFullYear(), date.getMonth(), monday + i)));
}

/** 월 키 "2026-12" */
export const toMonthKey = (value: string | Date): string => toDateKey(value).slice(0, 7);

/** "2026-12" 에서 delta 달 이동 → "2027-01" */
export function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  return toMonthKey(new Date(y, m - 1 + delta, 1));
}

/** 생년월일 입력 "2001.05.22" → 서버 날짜 "2001-05-22". 형식이 틀리거나 없는·미래 날짜면 null */
export function parseBirth(text: string, now: Date = new Date()): string | null {
  const m = /^(\d{4})[.-](\d{2})[.-](\d{2})$/.exec(text.trim());
  if (!m) return null;
  const [y, mo, d] = m.slice(1).map(Number);
  const date = new Date(y, mo - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d || date > now) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
}

/** 날짜 묶음 머리 "12월 10일 (목)" / 오늘이면 "12월 10일 (목) · 오늘" */
export function dayHeaderLabel(dateKey: string, now: Date = new Date()): string {
  return dateKey === toDateKey(now) ? `${formatDate(dateKey)} · 오늘` : formatDate(dateKey);
}

/** 같은 로컬 날짜끼리 묶기 (들어온 순서 유지) */
export function groupByDay<T>(items: T[], dateOf: (item: T) => string | Date): { key: string; items: T[] }[] {
  const out: { key: string; items: T[] }[] = [];
  for (const item of items) {
    const key = toDateKey(dateOf(item));
    const last = out[out.length - 1];
    if (last?.key === key) last.items.push(item);
    else out.push({ key, items: [item] });
  }
  return out;
}

/** "오후 2:00 ~ 2:30" (오전·오후가 같으면 끝 시각에서 뺀다). 끝이 없으면 시작만 */
export function formatTimeRange(startAt: string, endAt: string | null): string {
  const start = formatMeridiemTime(startAt);
  if (!endAt) return start;
  const end = formatMeridiemTime(endAt);
  return `${start} ~ ${start.slice(0, 2) === end.slice(0, 2) ? end.slice(3) : end}`;
}

/** 알림 시각 → "1일 전 알림" / "1시간 전 알림" / "30분 전 알림". 알림이 없으면 null */
export function remindLabel(startAt: string, remindAt: string | null): string | null {
  if (!remindAt) return null;
  const m = Math.round((new Date(startAt).getTime() - new Date(remindAt).getTime()) / 60000);
  if (m <= 0) return null;
  const amount = m % 1440 === 0 ? `${m / 1440}일` : m % 60 === 0 ? `${m / 60}시간` : `${m}분`;
  return `${amount} 전 알림`;
}
