import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { ApiError } from '@/apis/client';
import { interactionApi, type InteractionResponse, type ItemUseRequest } from '@/apis/interaction.api';
import type { ShopResponse } from '@/apis/shop.api';
import { BAG_QUERY_KEY } from '@/hooks/useBag';
import { TODAY_CARE_TASK_QUERY_KEY } from '@/hooks/useCareTask';
import { CHARACTER_QUERY_KEY } from '@/hooks/useCharacter';
import { COLLECTION_QUERY_KEY } from '@/hooks/useCollection';
import { ME_QUERY_KEY } from '@/hooks/useMe';
import { POINT_SUMMARY_QUERY_KEY } from '@/hooks/usePoints';
import { checkPointGain } from '@/lib/pointGain';
import { SHOP_QUERY_KEY } from '@/hooks/useShop';
import useCharacterReactionStore from '@/stores/useCharacterReactionStore';

/**
 * 상호작용 응답의 계정 레벨을 상점 캐시(마이룸 레벨 칩·상점 잠금 공용)에 바로 반영하고, 상점을 다시 불러온다.
 * 레벨이 오르면 해금된 상품의 잠금이 풀려야 하기 때문
 */
function syncAccountLevel(queryClient: QueryClient, result: InteractionResponse) {
  queryClient.setQueryData<ShopResponse>(SHOP_QUERY_KEY, (prev) =>
    prev ? { ...prev, accountLevel: result.accountLevel } : prev,
  );
  void queryClient.invalidateQueries({ queryKey: SHOP_QUERY_KEY });
}

/**
 * 상호작용 실패 안내 문구: 400·409 는 서버 detail("아직 배고프지 않아요", "오늘은 N번 모두 놀아 주었어요." 등) 그대로,
 * 나머지는 공통 문구
 */
export function getInteractionErrorMessage(error: unknown, fallback = '잠시 후 다시 시도해 주세요.'): string {
  if (error instanceof ApiError && (error.status === 400 || error.status === 409)) return error.detail;
  return fallback;
}

/**
 * 아이템 사용 (POST /myroom/interactions/use-item) — 가방 아이템과 기본 먹이기·씻기기 공용.
 * 성공하면 가방(남은 개수)과 캐릭터 상태(배고픔·더러움·레벨·꽃), 도감(꽃 만개·표정·간식 개수), 상점(계정 레벨)을 다시 불러온다.
 * 홈 캐릭터가 다음에 보일 때 기뻐하도록 알린다.
 */
export function useItemUseMutation() {
  const queryClient = useQueryClient();
  const notifyCared = useCharacterReactionStore((state) => state.notifyCared);

  return useMutation({
    mutationFn: (request: ItemUseRequest) => interactionApi.useItem(request),
    onSuccess: (result) => {
      syncAccountLevel(queryClient, result);
      notifyCared();
      void queryClient.invalidateQueries({ queryKey: BAG_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: CHARACTER_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: COLLECTION_QUERY_KEY });
    },
  });
}

/**
 * 놀아주기 (POST /myroom/interactions/play). 하루 횟수 제한은 서버가 검증한다.
 * 성공하면 캐릭터 상태와 도감(꽃 만개·표정), 상점(계정 레벨)을 다시 불러온다.
 * 서버가 '마음이와 놀아주기' 일일목표를 완료 처리(포인트 지급)하므로 일일목표·포인트도 다시 불러온다.
 * 홈 캐릭터가 다음에 보일 때 기뻐하도록 알린다.
 */
export function usePlayMutation() {
  const queryClient = useQueryClient();
  const notifyCared = useCharacterReactionStore((state) => state.notifyCared);

  return useMutation({
    mutationFn: () => interactionApi.play(),
    onSuccess: (result) => {
      syncAccountLevel(queryClient, result);
      notifyCared();
      void queryClient.invalidateQueries({ queryKey: CHARACTER_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: COLLECTION_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: TODAY_CARE_TASK_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: POINT_SUMMARY_QUERY_KEY });
      // 그날 첫 놀아주기면 포인트 획득 배너 (마이룸은 결과 시트를 닫을 때까지 usePointGainHold 로 기다리게 한다)
      void checkPointGain();
    },
  });
}
