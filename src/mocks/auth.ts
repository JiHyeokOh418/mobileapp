import type { ImageSourcePropType } from 'react-native';

export interface OnboardingFeature {
  id: string;
  /** 시안의 3D 아이콘 대신 쓰는 이모지 */
  emoji: string;
  title: string;
  description: string;
}

export interface GrowthLevel {
  level: number;
  label: string;
}

/** 온보딩 페이지 수 (페이지 점 개수) */
export const ONBOARDING_PAGE_COUNT = 3;

/**
 * 마스코트 이미지. assets/images/mascot.png 를 추가한 뒤
 * `require('@/assets/images/mascot.png')` 로 바꾸면 placeholder 대신 이미지가 표시됩니다.
 */
export const MASCOT_SOURCE: ImageSourcePropType | null = null;

export const onboardingFeatures: OnboardingFeature[] = [
  { id: 'counsel', emoji: '💬', title: 'AI 상담', description: '말을 걸면 그게 곧 상담이에요' },
  { id: 'record', emoji: '🗒️', title: '감정 기록', description: '기분·일기로 변화를 한눈에' },
  { id: 'doctor', emoji: '🩺', title: '의사 연결', description: '동의한 기록만 선생님께 전달' },
];

export const growthLevels: GrowthLevel[] = [
  { level: 1, label: '꼬질꼬질' },
  { level: 3, label: '토닥토닥' },
  { level: 5, label: '포근포근' },
];

export const growthPromises: string[] = ['AI는 진단하지 않아요', '믿고 쓰는 내 일기장', '랭킹·출석 압박 없음'];

/** 마음이 이름 최대 글자 수 */
export const PET_NAME_MAX_LENGTH = 8;

export interface SignupTerm {
  id: string;
  title: string;
  required: boolean;
  /** true 면 오른쪽에 "보기" 버튼을 둔다 (약관 전문) */
  hasDetail: boolean;
}

/** 회원가입 2/3 동의 항목. TODO: 실제 약관 문구·전문 링크는 기획/법무 확정 후 교체 */
export const signupTerms: SignupTerm[] = [
  { id: 'age', title: '만 14세 이상이에요', required: true, hasDetail: false },
  { id: 'service', title: '서비스 이용약관', required: true, hasDetail: true },
  { id: 'privacy', title: '개인정보 수집·이용 동의', required: true, hasDetail: true },
  { id: 'sensitive', title: '민감정보(감정·건강 기록) 처리 동의', required: true, hasDetail: true },
  { id: 'marketing', title: '알림·이벤트 정보 수신 동의', required: false, hasDetail: true },
];
