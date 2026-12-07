import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { clearSession, goToEntry } from '@/apis/client';
import { mypageApi, type MySettings, type MypageSummary } from '@/apis/mypage.api';
import { ME_QUERY_KEY } from '@/hooks/useMe';

export const SETTINGS_QUERY_KEY = ['mypage', 'settings'] as const;
export const PROFILE_QUERY_KEY = ['mypage', 'profile'] as const;
export const MYPAGE_SUMMARY_QUERY_KEY = ['mypage', 'summary'] as const;

/** 마이페이지 메인 (GET /mypage): 닉네임·함께한 날·설정 */
export function useMypageSummary() {
  return useQuery({ queryKey: MYPAGE_SUMMARY_QUERY_KEY, queryFn: mypageApi.getSummary });
}

export function useSettings() {
  return useQuery({ queryKey: SETTINGS_QUERY_KEY, queryFn: mypageApi.getSettings });
}

/** 토글 하나 바꾸기: 화면에 먼저 반영하고, 실패하면 되돌린다 */
export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mypageApi.updateSettings,
    onMutate: async (patch: Partial<MySettings>) => {
      await queryClient.cancelQueries({ queryKey: SETTINGS_QUERY_KEY });
      const prev = queryClient.getQueryData<MySettings>(SETTINGS_QUERY_KEY);
      if (prev) queryClient.setQueryData<MySettings>(SETTINGS_QUERY_KEY, { ...prev, ...patch });
      // 마이페이지 메인 토글도 같은 값을 쓴다
      const prevSummary = queryClient.getQueryData<MypageSummary>(MYPAGE_SUMMARY_QUERY_KEY);
      if (prevSummary) {
        queryClient.setQueryData<MypageSummary>(MYPAGE_SUMMARY_QUERY_KEY, {
          ...prevSummary,
          setting: { ...prevSummary.setting, ...patch },
        });
      }
      return { prev, prevSummary };
    },
    onError: (_e, _patch, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(SETTINGS_QUERY_KEY, ctx.prev);
      if (ctx?.prevSummary) queryClient.setQueryData(MYPAGE_SUMMARY_QUERY_KEY, ctx.prevSummary);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(SETTINGS_QUERY_KEY, data);
      void queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: MYPAGE_SUMMARY_QUERY_KEY });
    },
  });
}

export function useProfile() {
  return useQuery({ queryKey: PROFILE_QUERY_KEY, queryFn: mypageApi.getProfile });
}

/** 내 정보 수정: 성공하면 프로필·마이페이지·홈 이름을 다시 불러온다 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mypageApi.updateProfile,
    onSuccess: (data) => {
      queryClient.setQueryData(PROFILE_QUERY_KEY, data);
      void queryClient.invalidateQueries({ queryKey: MYPAGE_SUMMARY_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
    },
  });
}

/** 회원 탈퇴 → 앱 세션 정리 → 진입점(로그인) */
export function useWithdraw() {
  return useMutation({
    mutationFn: mypageApi.withdraw,
    onSuccess: async () => {
      await clearSession();
      goToEntry();
    },
  });
}
