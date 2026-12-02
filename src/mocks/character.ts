import type { CharacterLayerParams } from '@/components/character/characterAssets';

/** 캐릭터 정보 (이미지 조립값 + 정보창 표시값). 백엔드 캐릭터 조회 응답과 1:1로 맞출 것 */
export interface CharacterProfile extends CharacterLayerParams {
  name: string;
  /** 다음 단계까지 진행률 (0~100) */
  progress: number;
}

/**
 * 캐릭터 mock (기본 표정 · 1레벨 새싹).
 * 홈·상담·마이룸·채팅 화면이 모두 이 값을 쓴다.
 * TODO: 백엔드 캐릭터 조회 API 연결 후 응답값으로 교체
 */
export const mockCharacter: CharacterProfile = {
  name: '마음이',
  level: 1,
  expressionId: 1,
  flowerId: null,
  progress: 52,
};
