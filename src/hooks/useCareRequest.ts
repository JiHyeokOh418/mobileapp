import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { careRequestApi, type CareRequest, type CareRequestStatus } from '@/apis/careRequest.api';
import { ApiError } from '@/apis/client';
import { PROFILE_QUERY_KEY } from '@/hooks/useMypage';
import { NOTIFICATIONS_QUERY_KEY } from '@/hooks/useNotifications';
import useAuthStore from '@/stores/useAuthStore';

export const MY_CARE_REQUEST_QUERY_KEY = ['care-requests', 'me'] as const;
export const LATEST_CARE_REQUEST_QUERY_KEY = ['care-requests', 'me', 'latest'] as const;
const ACTIVE: CareRequestStatus[] = ['requested', 'contacting', 'connected'];

/** 요청 상태가 바뀌면 요청·알림(요청·예약 알림이 새로 생김)을 다시 불러온다 */
function invalidateCareRequest(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: MY_CARE_REQUEST_QUERY_KEY });
  void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
}
const messagesKey = (id: number) => ['care-requests', id, 'messages'] as const;

/** 진행 중인 내 요청 (연락 대기 중에는 15초마다 다시 확인) */
export function useMyCareRequest(poll = false) {
  return useQuery({
    queryKey: MY_CARE_REQUEST_QUERY_KEY,
    queryFn: careRequestApi.me,
    refetchInterval: poll ? 15_000 : false,
  });
}

/**
 * 가장 최근 요청 (상태와 상관없이). 진행 중이면 15초마다 다시 확인하고,
 * 상태가 바뀌면 요청·알림 캐시를 무효화한다.
 */
export function useLatestCareRequest() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: LATEST_CARE_REQUEST_QUERY_KEY,
    queryFn: careRequestApi.latest,
    refetchInterval: (q) => (q.state.data && ACTIVE.includes(q.state.data.status) ? 15_000 : false),
  });
  const status = query.data?.status;
  const prev = useRef(status);
  useEffect(() => {
    if (prev.current !== undefined && prev.current !== status) {
      void queryClient.invalidateQueries({ queryKey: MY_CARE_REQUEST_QUERY_KEY, exact: true });
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    }
    prev.current = status;
  }, [queryClient, status]);
  return query;
}

/** 주변 병원 요청(S6)·담당 의사 바로 요청(S11) 공용: 성공하면 응답을 /me 캐시에 넣는다 */
export function useCreateCareRequest() {
  const queryClient = useQueryClient();
  const onSuccess = (data: CareRequest) => {
    queryClient.setQueryData(MY_CARE_REQUEST_QUERY_KEY, data);
    invalidateCareRequest(queryClient);
  };
  return {
    nearby: useMutation({ mutationFn: careRequestApi.create, onSuccess }),
    direct: useMutation({ mutationFn: careRequestApi.direct, onSuccess }),
  };
}

export function useCancelCareRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: careRequestApi.cancel,
    onSuccess: () => {
      queryClient.setQueryData(MY_CARE_REQUEST_QUERY_KEY, null);
      invalidateCareRequest(queryClient);
    },
  });
}

/** 예약 채팅 메시지. 화면에 있는 동안 실시간 연결을 열어 두고, 새 메시지·읽음 이벤트가 오면 다시 받는다 */
export function useCareMessages(requestId: number) {
  const queryClient = useQueryClient();
  const enabled = Number.isFinite(requestId);

  useEffect(() => {
    if (!enabled) return;
    return careRequestApi.subscribeMessages(requestId, () => {
      void queryClient.invalidateQueries({ queryKey: messagesKey(requestId) });
    });
  }, [enabled, queryClient, requestId]);

  return useQuery({
    queryKey: messagesKey(requestId),
    queryFn: () => careRequestApi.messages(requestId),
    enabled,
  });
}

export function useSendCareMessage(requestId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => careRequestApi.send(requestId, content),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: messagesKey(requestId) }),
  });
}

export function useRegisterDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ appointmentId, choice }: { appointmentId: number; choice: 'register' | 'once' }) =>
      careRequestApi.register(appointmentId, choice),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['care-requests', 'appointments'] });
    },
  });
}

/** 이미 진료 후 선택을 한 예약 (409 중 '이미 선택한 예약입니다.') */
export const isAlreadyChosen = (error: unknown) =>
  error instanceof ApiError && error.status === 409 && error.detail.includes('이미 선택');

/** 이번 앱 실행 중 이미 띄운 예약 (같은 예약으로 다시 띄우지 않는다) */
const shownFollowups = new Set<number>();

/**
 * 진료 후 선택(S10) 시트 띄우기: 이 훅을 쓰는 화면(홈)이 보일 때와 앱이 다시 활성화될 때
 * GET /care-requests/appointments/pending-followup 을 확인하고, 있으면 /care/after/{id} 를 띄운다.
 * 로그인 전·가입(필수 동의) 중에는 부르지 않는다.
 */
export function usePendingFollowup() {
  const check = useCallback(() => {
    const { isLoggedIn, needsConsent } = useAuthStore.getState();
    if (!isLoggedIn || needsConsent) return;
    careRequestApi
      .pendingFollowup()
      .then((a) => {
        if (!a || shownFollowups.has(a.appointmentId)) return;
        shownFollowups.add(a.appointmentId);
        router.push({
          pathname: '/care/after/[id]',
          params: { id: a.appointmentId, doctor: `${a.doctor.name} 선생님`, hospital: a.hospital.name },
        });
      })
      .catch((error: unknown) => console.warn('[usePendingFollowup] check failed', error));
  }, []);

  useFocusEffect(check);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => sub.remove();
  }, [check]);
}

/** 환자용 예약 상세 (S9). 404 는 다시 시도하지 않는다 */
export function useCareAppointment(appointmentId: number) {
  return useQuery({
    queryKey: ['care-requests', 'appointments', appointmentId],
    queryFn: () => careRequestApi.appointment(appointmentId),
    enabled: Number.isFinite(appointmentId),
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 2,
  });
}
