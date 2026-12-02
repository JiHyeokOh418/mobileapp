import type { ImageSourcePropType } from 'react-native';

/**
 * 마이페이지 묶음(01~12) mock. API 연결 전까지 PNG(page/mypage_frames_2x) 값을 그대로 쓴다.
 * 이미지 require 는 여기 한 곳에 모은다 — 고해상도로 바꿀 때 assets/images/mypage 파일만 교체하면 된다.
 */
export const MYPAGE_IMAGES = {
  mascotDefault: require('@/assets/images/mypage/mascot-default.png'),
  mascotFlower: require('@/assets/images/mypage/mascot-flower.png'),
  mascotRest: require('@/assets/images/mypage/mascot-rest.png'),
  mascotCloudy: require('@/assets/images/mypage/mascot-cloudy.png'),
  mascotBlanket: require('@/assets/images/mypage/mascot-blanket.png'),
  faceGood: require('@/assets/images/mypage/face-good.png'),
  faceNormal: require('@/assets/images/mypage/face-normal.png'),
  faceLow: require('@/assets/images/mypage/face-low.png'),
  faceAvatarCircle: require('@/assets/images/mypage/face-avatar-circle.png'),
} satisfies Record<string, ImageSourcePropType>;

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

export type Gender = 'female' | 'male';

/** 03 내 정보 수정 초기값 (03 PNG 값 그대로 — 02 와 다름) */
export const editProfileDefaults = {
  nickname: '숨표',
  name: '조수민',
  email: 'sumin@example.com',
  birth: '2001.05.22',
  gender: 'female' as Gender,
};

export const NICKNAME_MAX = 10;

/* ── 마음 날씨 5단계 ── */

export type WeatherId = 'rain' | 'cloudy' | 'partly' | 'clear' | 'sunny';

export interface Weather {
  id: WeatherId;
  label: string;
  image: ImageSourcePropType;
  /** tokens.js 의 weather-* 색 키 */
  colorKey: `weather-${WeatherId}`;
}

/** 날씨 선택 순서(비 → 화창) */
export const weathers: Weather[] = [
  { id: 'rain', label: '비 와요', image: require('@/assets/images/mypage/weather-rain.png'), colorKey: 'weather-rain' },
  { id: 'cloudy', label: '흐려요', image: require('@/assets/images/mypage/weather-cloudy.png'), colorKey: 'weather-cloudy' },
  { id: 'partly', label: '구름 조금', image: require('@/assets/images/mypage/weather-partly.png'), colorKey: 'weather-partly' },
  { id: 'clear', label: '맑아요', image: require('@/assets/images/mypage/weather-clear.png'), colorKey: 'weather-clear' },
  { id: 'sunny', label: '화창해요', image: require('@/assets/images/mypage/weather-sunny.png'), colorKey: 'weather-sunny' },
];

/* ── 감정 10개 (07 시트: 4 / 4 / 2 배치) ── */

export const emotions = ['평온', '기쁨', '감사', '설렘', '뿌듯함', '피곤', '불안', '우울', '외로움', '무기력'] as const;
export type Emotion = (typeof emotions)[number];
