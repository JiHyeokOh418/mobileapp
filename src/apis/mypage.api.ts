/**
 * 마이페이지 API (.claude/rule/backend_api.md [mypage]).
 * - GET /mypage: 메인 요약 (프로필 카드 + 설정)
 * - GET·PATCH /mypage/profile: 내 정보 (기본 정보 + 연결된 진료 + 공유 설정) / 수정은 보낸 값만 바뀐다
 * - PATCH /mypage/settings: 숫자·기록 현황 숨기기, 마음 리포트·일기 공유 (보낸 값만 바뀐다)
 * EXPO_PUBLIC_USE_MOCK_API 가 'false' 가 아니면 mock(src/mocks/mypageApi.ts)을 쓴다.
 */
import { apiRequest } from '@/apis/client';
import { mockMypageApi } from '@/mocks/mypageApi';

export type UserGender = 'male' | 'female';

/** UserSettingResponseDTO */
export interface UserSetting {
  hideStats: boolean;
  /** 예전 이름. 서버가 shareReport 와 같은 값으로 채운다 */
  shareWithDoctor: boolean | null;
  /** 마음 리포트 선생님께 공유 */
  shareReport: boolean;
  /** 일기 내용 공유하기 (끄면 요약만 전달) */
  shareDiary: boolean;
  /** 일기 AI 분석 동의 */
  diaryAiConsent: boolean;
}

/** MypageSummaryResponseDTO */
export interface MypageSummary {
  profile: {
    nickname: string | null;
    /** YYYY-MM-DD (서버 KST 기준 오늘) */
    today: string;
    daysTogether: number;
  };
  setting: UserSetting;
}

/** LinkedDoctorResponseDTO (현재 담당 의사) */
export interface LinkedDoctor {
  doctorId: number;
  name: string | null;
  nickname: string | null;
  startedAt: string | null;
  hospitalId: number | null;
  hospitalName: string | null;
  /** 다음 진료 일시 (ISO). 없으면 null */
  nextAppointmentAt: string | null;
}

/** MyProfileResponseDTO */
export interface MyProfile {
  id: number;
  email: string | null;
  nickname: string | null;
  name: string | null;
  gender: UserGender | null;
  /** YYYY-MM-DD */
  birthDate: string | null;
  linkedDoctors: LinkedDoctor[];
  setting: UserSetting;
  age: number | null;
  /** YYYY-MM-DD */
  joinedAt: string | null;
  daysSinceJoin: number | null;
}

/** MyProfileUpdateDTO (보낸 값만 수정. 닉네임 2~10자, 이름 1~50자, 생년월일은 오늘 이전) */
export interface MyProfileUpdate {
  nickname?: string;
  name?: string;
  gender?: UserGender;
  /** YYYY-MM-DD */
  birthDate?: string;
}

/** UserSettingUpdateDTO (보낸 값만 수정) */
export type UserSettingUpdate = Partial<Pick<UserSetting, 'hideStats' | 'shareReport' | 'shareDiary' | 'diaryAiConsent'>>;

export interface MypageApi {
  getSummary: () => Promise<MypageSummary>;
  getProfile: () => Promise<MyProfile>;
  updateProfile: (request: MyProfileUpdate) => Promise<MyProfile>;
  updateSettings: (request: UserSettingUpdate) => Promise<UserSetting>;
}

const realMypageApi: MypageApi = {
  getSummary: () => apiRequest<MypageSummary>('/mypage'),
  getProfile: () => apiRequest<MyProfile>('/mypage/profile'),
  updateProfile: (request) => apiRequest<MyProfile>('/mypage/profile', { method: 'PATCH', body: request }),
  updateSettings: (request) => apiRequest<UserSetting>('/mypage/settings', { method: 'PATCH', body: request }),
};

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';

export const mypageApi: MypageApi = USE_MOCK ? mockMypageApi : realMypageApi;
