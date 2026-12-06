import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { careRequestApi, type CareRequest } from '@/apis/careRequest.api';
import { PROFILE_QUERY_KEY } from '@/hooks/useMypage';

export const MY_CARE_REQUEST_QUERY_KEY = ['care-requests', 'me'] as const;
const messagesKey = (id: number) => ['care-requests', id, 'messages'] as const;

/** 진행 중인 내 요청 (연락 대기 중에는 15초마다 다시 확인) */
export function useMyCareRequest(poll = false) {
  return useQuery({
    queryKey: MY_CARE_REQUEST_QUERY_KEY,
    queryFn: careRequestApi.me,
    refetchInterval: poll ? 15_000 : false,
  });
}

/** 주변 병원 요청(S6)·담당 의사 바로 요청(S11) 공용: 성공하면 응답을 /me 캐시에 넣는다 */
export function useCreateCareRequest() {
  const queryClient = useQueryClient();
  const onSuccess = (data: CareRequest) => queryClient.setQueryData(MY_CARE_REQUEST_QUERY_KEY, data);
  return {
    nearby: useMutation({ mutationFn: careRequestApi.create, onSuccess }),
    direct: useMutation({ mutationFn: careRequestApi.direct, onSuccess }),
  };
}

export function useCancelCareRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: careRequestApi.cancel,
    onSuccess: () => queryClient.setQueryData(MY_CARE_REQUEST_QUERY_KEY, null),
  });
}

/** 예약 채팅 메시지. 실시간 연결이 없어 5초마다 다시 받는다 */
export function useCareMessages(requestId: number) {
  return useQuery({
    queryKey: messagesKey(requestId),
    queryFn: () => careRequestApi.messages(requestId),
    enabled: Number.isFinite(requestId),
    // ponytail: 5초 폴링 + 전체 목록. 대화가 길어지면 afterId 로 새 메시지만 받기
    refetchInterval: 5_000,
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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY }),
  });
}
