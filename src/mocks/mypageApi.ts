/**
 * 마이페이지 API mock — mypage.api.ts 의 MypageApi 와 같은 모양으로 응답한다.
 * 앱이 켜져 있는 동안 내 정보·설정 수정 결과를 메모리에 유지한다.
 */
import type { MyProfile, MypageApi, MypageSummary, UserSetting } from '@/apis/mypage.api';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** 오늘 날짜 YYYY-MM-DD (기기 시간 기준) */
const todayString = () => {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${mm}-${dd}`;
};

let setting: UserSetting = {
  hideStats: false,
  shareWithDoctor: true,
  shareReport: true,
  shareDiary: false,
  diaryAiConsent: false,
};

let profile: Omit<MyProfile, 'setting'> = {
  id: 1,
  email: 'sumin@example.com',
  nickname: '숨표',
  name: '조수민',
  gender: 'female',
  birthDate: '2001-05-22',
  linkedDoctors: [
    {
      doctorId: 1,
      name: '[담당 선생님]',
      nickname: null,
      startedAt: '2026-10-27T09:00:00+09:00',
      hospitalId: 1,
      hospitalName: '[병원 이름] 정신건강의학과',
      nextAppointmentAt: '2026-12-21T10:00:00+09:00',
    },
  ],
  age: 25,
  joinedAt: '2026-10-27',
  daysSinceJoin: 23,
};

export const mockMypageApi: MypageApi = {
  getSummary: async () => {
    await delay(200);
    const summary: MypageSummary = {
      profile: { nickname: profile.nickname, today: todayString(), daysTogether: profile.daysSinceJoin ?? 1 },
      setting,
    };
    return summary;
  },
  getProfile: async () => {
    await delay(200);
    return { ...profile, setting };
  },
  updateProfile: async (request) => {
    await delay(300);
    profile = { ...profile, ...request };
    return { ...profile, setting };
  },
  updateSettings: async (request) => {
    await delay(200);
    setting = { ...setting, ...request };
    if (request.shareReport !== undefined) setting.shareWithDoctor = request.shareReport;
    return setting;
  },
};
