import type { ImageSourcePropType } from 'react-native';

export type WeekDayStatus = 'done' | 'today' | 'upcoming';

export interface WeekDay {
  key: string;
  label: string;
  date: number;
  status: WeekDayStatus;
  isSunday?: boolean;
}

export interface CareItem {
  id: string;
  label: string;
  points: number;
}

export interface HomeUser {
  nickname: string;
  characterName: string;
  totalPoints: number;
  daysTogether: number;
  hasUnreadNotification: boolean;
}

/**
 * 마스코트 이미지. assets/images/mascot.png 를 추가한 뒤
 * `require('@/assets/images/mascot.png')` 로 바꾸면 placeholder 대신 이미지가 표시됩니다.
 */
export const MASCOT_SOURCE: ImageSourcePropType | null = require('@/assets/images/mypage/mascot-flower.png');

export const homeUser: HomeUser = {
  nickname: '숨표',
  characterName: '봉오리 마음이',
  totalPoints: 1250,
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

export const careItems: CareItem[] = [
  { id: 'chat', label: '마음이와 대화하기', points: 50 },
  { id: 'diary', label: '한 줄 일기 쓰기', points: 30 },
  { id: 'medicine', label: '아침 약 먹기', points: 10 },
  { id: 'walk', label: '10분 산책하기', points: 20 },
];

export const initialCompletedCareIds: string[] = ['medicine'];
