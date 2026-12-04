import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { mypageApi, type MyProfile, type MyProfileUpdate, type MypageSummary, type UserSetting, type UserSettingUpdate } from '@/apis/mypage.api';
import { ME_QUERY_KEY } from '@/hooks/useMe';

export const MYPAGE_SUMMARY_QUERY_KEY = ['mypage', 'summary'] as const;
export const MY_PROFILE_QUERY_KEY = ['mypage', 'profile'] as const;

/** 마이페이지 메인 요약 (GET /mypage): 프로필 카드 + 설정 */
export function useMypageSummary() {
  return useQuery({ queryKey: MYPAGE_SUMMARY_QUERY_KEY, queryFn: mypageApi.getSummary });
}

/** 내 정보 (GET /mypage/profile): 기본 정보 + 연결된 진료 + 공유 설정 */
export function useMyProfile() {
  return useQuery({ queryKey: MY_PROFILE_QUERY_KEY, queryFn: mypageApi.getProfile });
}

/**
 * 내 정보 수정 (PATCH /mypage/profile, 보낸 값만 수정).
 * 응답으로 내 정보 캐시를 바로 바꾸고, 닉네임을 쓰는 마이페이지 메인·홈(내 정보)은 다시 불러온다.
 */
export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: MyProfileUpdate) => mypageApi.updateProfile(request),
    onSuccess: (result) => {
      queryClient.setQueryData<MyProfile>(MY_PROFILE_QUERY_KEY, result);
      void queryClient.invalidateQueries({ queryKey: MYPAGE_SUMMARY_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
    },
  });
}

/**
 * 설정 수정 (PATCH /mypage/settings, 보낸 값만 수정).
 * 토글이 바로 반응하도록 두 캐시(메인 요약·내 정보)의 설정을 먼저 바꾸고, 실패하면 되돌린다.
 */
export function useUpdateSettingsMutation() {
  const queryClient = useQueryClient();

  const patchSetting = (patch: (prev: UserSetting) => UserSetting) => {
    queryClient.setQueryData<MypageSummary>(MYPAGE_SUMMARY_QUERY_KEY, (prev) =>
      prev ? { ...prev, setting: patch(prev.setting) } : prev,
    );
    queryClient.setQueryData<MyProfile>(MY_PROFILE_QUERY_KEY, (prev) =>
      prev ? { ...prev, setting: patch(prev.setting) } : prev,
    );
  };

  return useMutation({
    mutationFn: (request: UserSettingUpdate) => mypageApi.updateSettings(request),
    onMutate: async (request) => {
      await queryClient.cancelQueries({ queryKey: ['mypage'] });
      const previous = {
        summary: queryClient.getQueryData<MypageSummary>(MYPAGE_SUMMARY_QUERY_KEY),
        profile: queryClient.getQueryData<MyProfile>(MY_PROFILE_QUERY_KEY),
      };
      patchSetting((prev) => ({ ...prev, ...request }));
      return previous;
    },
    onError: (_error, _request, previous) => {
      if (!previous) return;
      queryClient.setQueryData(MYPAGE_SUMMARY_QUERY_KEY, previous.summary);
      queryClient.setQueryData(MY_PROFILE_QUERY_KEY, previous.profile);
    },
    onSuccess: (result) => patchSetting(() => result),
  });
}
