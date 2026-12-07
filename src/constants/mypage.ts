import type { ImageSourcePropType } from 'react-native';

/**
 * 마이페이지·기록 화면 공용 상수.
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

export type Gender = 'female' | 'male';

export const NICKNAME_MAX = 10;
/** 마음 기록 한 줄 (백엔드 memo 255자) */
export const MOOD_NOTE_MAX = 255;
/** 일기 본문 (백엔드 content 5000자) */
export const DIARY_MAX = 5000;

/* ── 마음 날씨 5단계 = 서버 moodScore 1~5 ── */

export type WeatherId = 'rain' | 'cloudy' | 'partly' | 'clear' | 'sunny';

export interface Weather {
  id: WeatherId;
  label: string;
  image: ImageSourcePropType;
  /** tokens.js 의 weather-* 색 키 */
  colorKey: `weather-${WeatherId}`;
}

/** 날씨 선택 순서(비 → 화창). 인덱스 + 1 이 moodScore */
export const weathers: Weather[] = [
  { id: 'rain', label: '비 와요', image: require('@/assets/images/mypage/weather-rain.png'), colorKey: 'weather-rain' },
  { id: 'cloudy', label: '흐려요', image: require('@/assets/images/mypage/weather-cloudy.png'), colorKey: 'weather-cloudy' },
  { id: 'partly', label: '구름 조금', image: require('@/assets/images/mypage/weather-partly.png'), colorKey: 'weather-partly' },
  { id: 'clear', label: '맑아요', image: require('@/assets/images/mypage/weather-clear.png'), colorKey: 'weather-clear' },
  { id: 'sunny', label: '화창해요', image: require('@/assets/images/mypage/weather-sunny.png'), colorKey: 'weather-sunny' },
];

export const scoreToWeather = (score: number): Weather => weathers[Math.min(5, Math.max(1, score)) - 1];
export const weatherToScore = (id: WeatherId): number => weathers.findIndex((w) => w.id === id) + 1;

/* ── 서버 moodLevel(good·neutral·bad) 얼굴 ── */

export type MoodLevel = 'good' | 'neutral' | 'bad';

export const MOOD_FACES: Record<MoodLevel, { label: string; image: ImageSourcePropType }> = {
  good: { label: '기분 좋음', image: MYPAGE_IMAGES.faceGood },
  neutral: { label: '기분 중간', image: MYPAGE_IMAGES.faceNormal },
  bad: { label: '기분 별로', image: MYPAGE_IMAGES.faceLow },
};

/* ── 감정 10개 (서버 moodTag 와 같은 값, 시트: 4 / 4 / 2 배치) ── */

export const emotions = ['평온', '기쁨', '감사', '설렘', '뿌듯함', '피곤', '불안', '우울', '외로움', '무기력'] as const;
export type Emotion = (typeof emotions)[number];
