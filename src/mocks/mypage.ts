import type { Gender } from '@/constants/mypage';

/* ── 사용자 ── */

export interface MyPageUser {
  nickname: string;
  /** 01 프로필 카드 날짜 */
  dateLabel: string;
  stageLabel: string;
  daysTogether: number;
  name: string;
  email: string;
  birth: string;
  joinedAt: string;
  clinic: { hospital: string; doctor: string; nextVisit: string };
}

export const myPageUser: MyPageUser = {
  nickname: '숨표',
  dateLabel: '11월 12일 (목)',
  stageLabel: '새싹 마음이',
  daysTogether: 23,
  name: '[이름]',
  email: 'example@email.com',
  birth: '[YYYY.MM.DD]',
  joinedAt: '2026.10.27',
  clinic: { hospital: '[병원 이름] 정신건강의학과', doctor: '[담당 선생님]', nextVisit: '11월 21일' },
};

/** 02 공유 설정 초기값 */
export const shareSettings = {
  moodReport: true,
  diaryContent: false,
};

/** 03 내 정보 수정 초기값 (03 PNG 값 그대로 — 02 와 다름) */
export const editProfileDefaults = {
  nickname: '숨표',
  name: '조수민',
  email: 'sumin@example.com',
  birth: '2001.05.22',
  gender: 'female' as Gender,
};

