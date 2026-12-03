/**
 * 캐릭터 mock — character.api.ts 의 CharacterApi 와 같은 모양(CharacterResponseDTO)으로 응답한다.
 * 홈·상담·마이룸·채팅 화면은 모두 useCharacter() 로 이 값을 받는다.
 * 앱이 켜져 있는 동안만 메모리에 유지된다.
 */
import type { CharacterApi, CharacterResponse } from '@/apis/character.api';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// 기본 표정 · 1레벨 새싹. hunger·dirtiness 는 높을수록 배고프고 더럽다 (아이템 사용 mock 이 값을 바꾼다)
let character: CharacterResponse = {
  characterId: 1,
  name: '마음이',
  level: 1,
  exp: 52,
  nextLevelExp: 100,
  hunger: 40,
  dirtiness: 30,
  currentFlower: null,
  mood: { expressionId: 1, name: '기본', imageUrl: null },
  position: { x: 0.5, y: 0.5 },
  footprintW: 1,
  footprintH: 1,
};

export const getMockCharacter = () => character;

/** 아이템 사용 등으로 바뀐 캐릭터 상태를 반영한다 (mocks/interaction.ts) */
export function updateMockCharacter(patch: Partial<CharacterResponse>) {
  character = { ...character, ...patch };
}

export const mockCharacterApi: CharacterApi = {
  getCharacter: async () => {
    await delay(200);
    return character;
  },
};
