/** 시간 표시 유틸 (기기 로컬 시간 기준) */

const pad = (value: number) => String(value).padStart(2, '0');

/** "09:21" */
export function formatClock(iso: string): string {
  const date = new Date(iso);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "오전 9:12" */
export function formatMeridiemTime(iso: string): string {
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
