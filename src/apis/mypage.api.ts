/**
 * 마이페이지 설정·프로필 API (S4 설정, S11 내 담당 의사).
 */
import { apiRequest } from '@/apis/client';
import type { Gender } from '@/constants/mypage';

export interface MySettings {
  /** 마이페이지·기록의 숫자·기록 현황 숨기기 */
  hideStats: boolean;
  /** 마음 리포트를 담당 선생님께 공유 */
  shareReport: boolean;
  /** 일기 본문도 공유 */
  shareDiary: boolean;
  /** 일기 AI 분석 동의 */
  diaryAiConsent: boolean;
}

export interface LinkedDoctor {
  doctorId: number;
  name: string;
  nickname: string | null;
  /** 담당 시작일 */
  startedAt: string;
  hospitalId: number | null;
  hospitalName: string | null;
  nextAppointmentAt: string | null;
}

export interface MyProfile {
  id: number;
  email: string | null;
  nickname: string | null;
  name: string | null;
  gender: Gender | null;
  /** YYYY-MM-DD */
  birthDate: string | null;
  /** 프로필 그림 key (constants/mypage PROFILE_IMAGES). null 이면 기본 그림 */
  profileImage: string | null;
  age: number | null;
  /** YYYY-MM-DD */
  joinedAt: string | null;
  setting: MySettings;
  linkedDoctors: LinkedDoctor[];
}

export interface ProfileUpdateInput {
  nickname?: string;
  name?: string;
  gender?: Gender;
  birthDate?: string;
  /** null 이면 기본 그림으로 돌아간다 */
  profileImage?: string | null;
}

/** GET /mypage: 프로필 카드 + 설정 */
export interface MypageSummary {
  profile: { nickname: string | null; profileImage: string | null; today: string; daysTogether: number };
  setting: MySettings;
}

export const mypageApi = {
  getSummary: () => apiRequest<MypageSummary>('/mypage'),
  getSettings: () => apiRequest<MySettings>('/mypage/settings'),
  /** 보낸 값만 바뀐다 */
  updateSettings: (patch: Partial<MySettings>) => apiRequest<MySettings>('/mypage/settings', { method: 'PATCH', body: patch }),
  getProfile: () => apiRequest<MyProfile>('/mypage/profile'),
  /** 보낸 값만 바뀐다 */
  updateProfile: (input: ProfileUpdateInput) => apiRequest<MyProfile>('/mypage/profile', { method: 'PATCH', body: input }),
  /** 회원 탈퇴 (모든 기기 로그아웃) */
  withdraw: () => apiRequest<null>('/users/me', { method: 'DELETE' }),
};
