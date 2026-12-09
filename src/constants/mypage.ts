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
  faceNormal: require('@/assets/images/mypage/face-normal.png'),
  faceAvatarCircle: require('@/assets/images/mypage/face-avatar-circle.png'),
} satisfies Record<string, ImageSourcePropType>;

/**
 * 프로필 그림 목록 (마이페이지 프로필 그림 고르기). 서버(users.profile_image)에는 key 만 저장한다.
 * 그림을 늘릴 때는 여기에만 추가한다. key 는 영문 소문자·숫자·- 만 (서버 검증과 같음).
 */
export const PROFILE_IMAGES = [
  { key: 'mascot-default', label: '기본 마음이', source: MYPAGE_IMAGES.mascotDefault },
  { key: 'mascot-flower', label: '꽃 든 마음이', source: MYPAGE_IMAGES.mascotFlower },
  { key: 'mascot-rest', label: '쉬는 마음이', source: MYPAGE_IMAGES.mascotRest },
  { key: 'mascot-cloudy', label: '흐린 날 마음이', source: MYPAGE_IMAGES.mascotCloudy },
  { key: 'mascot-blanket', label: '담요 덮은 마음이', source: MYPAGE_IMAGES.mascotBlanket },
  // 꽃 마음이 2D (assets/images/profile)
  { key: 'flower-sprout', label: '새싹 마음이', source: require('@/assets/images/profile/profile2d_01_sprout.png') },
  { key: 'flower-cherry', label: '벚꽃 마음이', source: require('@/assets/images/profile/profile2d_02_cherry.png') },
  { key: 'flower-sunflower', label: '해바라기 마음이', source: require('@/assets/images/profile/profile2d_03_sunflower.png') },
  { key: 'flower-seedling', label: '떡잎 마음이', source: require('@/assets/images/profile/profile2d_04_seedling.png') },
  { key: 'flower-tulip', label: '튤립 마음이', source: require('@/assets/images/profile/profile2d_05_tulip.png') },
  { key: 'flower-hydrangea', label: '수국 마음이', source: require('@/assets/images/profile/profile2d_06_hydrangea.png') },
  { key: 'flower-daffodil', label: '수선화 마음이', source: require('@/assets/images/profile/profile2d_07_daffodil.png') },
  { key: 'flower-peony', label: '작약 마음이', source: require('@/assets/images/profile/profile2d_08_peony.png') },
  { key: 'flower-periwinkle', label: '일일초 마음이', source: require('@/assets/images/profile/profile2d_09_periwinkle.png') },
  { key: 'flower-camellia', label: '동백 마음이', source: require('@/assets/images/profile/profile2d_10_camellia.png') },
] as const satisfies readonly { key: string; label: string; source: ImageSourcePropType }[];

export type ProfileImage = (typeof PROFILE_IMAGES)[number];

/** 서버 key 에 맞는 프로필 그림. 고르기 전(null)이거나 목록에서 빠진 key 면 기본 마음이 */
export function getProfileImage(key: string | null): ProfileImage {
  return PROFILE_IMAGES.find((image) => image.key === key) ?? PROFILE_IMAGES[0];
}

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

/* ── 감정 10개 (서버 moodTag 와 같은 값, 시트: 4 / 4 / 2 배치) ── */

export const emotions = ['평온', '기쁨', '감사', '설렘', '뿌듯함', '피곤', '불안', '우울', '외로움', '무기력'] as const;
export type Emotion = (typeof emotions)[number];
