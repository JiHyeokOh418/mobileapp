export type WeekDayStatus = 'done' | 'today' | 'upcoming';

export interface WeekDay {
  key: string;
  label: string;
  date: number;
  status: WeekDayStatus;
  isSunday?: boolean;
}

export interface HomeUser {
  nickname: string;
  daysTogether: number;
  hasUnreadNotification: boolean;
}

export const homeUser: HomeUser = {
  nickname: '숨표',
  daysTogether: 23,
  hasUnreadNotification: true,
};

export const weekDays: WeekDay[] = [
  { key: 'mon', label: '월', date: 16, status: 'done' },
  { key: 'tue', label: '화', date: 17, status: 'today' },
  { key: 'wed', label: '수', date: 18, status: 'done' },
  { key: 'thu', label: '목', date: 19, status: 'done' },
  { key: 'fri', label: '금', date: 20, status: 'done' },
  { key: 'sat', label: '토', date: 21, status: 'done' },
  { key: 'sun', label: '일', date: 22, status: 'done', isSunday: true },
];
