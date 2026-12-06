import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { clearSession, goToEntry } from '@/apis/client';
import { mypageApi, type MySettings } from '@/apis/mypage.api';

export const SETTINGS_QUERY_KEY = ['mypage', 'settings'] as const;
export const PROFILE_QUERY_KEY = ['mypage', 'profile'] as const;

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
      return { prev };
    },
    onError: (_e, _patch, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(SETTINGS_QUERY_KEY, ctx.prev);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(SETTINGS_QUERY_KEY, data);
      void queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    },
  });
}

export function useProfile() {
  return useQuery({ queryKey: PROFILE_QUERY_KEY, queryFn: mypageApi.getProfile });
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
