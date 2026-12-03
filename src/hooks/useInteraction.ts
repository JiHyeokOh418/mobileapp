import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/apis/client';
import { interactionApi, type ItemUseRequest } from '@/apis/interaction.api';
import { BAG_QUERY_KEY } from '@/hooks/useBag';
import { TODAY_CARE_TASK_QUERY_KEY } from '@/hooks/useCareTask';
import { CHARACTER_QUERY_KEY } from '@/hooks/useCharacter';
import { COLLECTION_QUERY_KEY } from '@/hooks/useCollection';
import { ME_QUERY_KEY } from '@/hooks/useMe';
import { POINT_SUMMARY_QUERY_KEY } from '@/hooks/usePoints';

/**
 * 상호작용 실패 안내 문구: 400 은 서버 detail("아직 배고프지 않아요", 하루 놀아주기 초과 등) 그대로,
 * 나머지는 공통 문구
 */
export function getInteractionErrorMessage(error: unknown, fallback = '잠시 후 다시 시도해 주세요.'): string {
  if (error instanceof ApiError && error.status === 400) return error.detail;
  return fallback;
}

/**
 * 아이템 사용 (POST /myroom/interactions/use-item) — 가방 아이템과 기본 먹이기·씻기기 공용.
 * 성공하면 가방(남은 개수)과 캐릭터 상태(배고픔·더러움·레벨·꽃), 도감(꽃 만개·표정·간식 개수)을 다시 불러온다.
 */
export function useItemUseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ItemUseRequest) => interactionApi.useItem(request),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: BAG_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: CHARACTER_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: COLLECTION_QUERY_KEY });
    },
  });
}

/**
 * 놀아주기 (POST /myroom/interactions/play). 하루 횟수 제한은 서버가 검증한다.
 * 성공하면 캐릭터 상태와 도감(꽃 만개·표정)을 다시 불러온다.
 * 서버가 '마음이와 놀아주기' 일일목표를 완료 처리(포인트 지급)하므로 일일목표·포인트도 다시 불러온다.
 */
export function usePlayMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => interactionApi.play(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHARACTER_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: COLLECTION_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: TODAY_CARE_TASK_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: POINT_SUMMARY_QUERY_KEY });
    },
  });
}
