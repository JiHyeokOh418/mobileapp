import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { characterApi } from '@/apis/character.api';
import { toCharacterProfile } from '@/components/character/characterProfile';

export const CHARACTER_QUERY_KEY = ['myroom', 'character'] as const;

/**
 * 내 캐릭터 상태 (GET /myroom/character). 홈·상담·채팅·마이룸의 캐릭터는 모두 이 값을 쓴다.
 * 캐릭터 상태가 바뀌는 곳(아이템 사용·놀아주기 등)에서 CHARACTER_QUERY_KEY 를 invalidate 하면 모든 화면에 반영된다.
 * data 는 화면용 CharacterProfile 로 변환된 값이다.
 */
export function useCharacter() {
  return useQuery({ queryKey: CHARACTER_QUERY_KEY, queryFn: characterApi.getCharacter, select: toCharacterProfile });
}

/** 캐릭터 이름 변경 (PUT /myroom/character/name). 응답이 캐릭터 상태라 그대로 캐시에 넣어 모든 화면에 반영한다 */
export function useRenameCharacter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: characterApi.renameCharacter,
    onSuccess: (data) => queryClient.setQueryData(CHARACTER_QUERY_KEY, data),
  });
}
