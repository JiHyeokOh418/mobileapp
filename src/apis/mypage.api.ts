/**
 * 마이페이지 설정·프로필 API (S4 설정, S11 내 담당 의사). 새 화면용이라 mock 없이 실제 API만 쓴다.
 */
import { apiRequest } from '@/apis/client';

export interface MySettings {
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
  nickname: string | null;
  name: string | null;
  setting: MySettings;
  linkedDoctors: LinkedDoctor[];
}

export const mypageApi = {
  getSettings: () => apiRequest<MySettings>('/mypage/settings'),
  /** 보낸 값만 바뀐다 */
  updateSettings: (patch: Partial<MySettings>) => apiRequest<MySettings>('/mypage/settings', { method: 'PATCH', body: patch }),
  getProfile: () => apiRequest<MyProfile>('/mypage/profile'),
  /** 회원 탈퇴 (모든 기기 로그아웃) */
  withdraw: () => apiRequest<null>('/users/me', { method: 'DELETE' }),
};
