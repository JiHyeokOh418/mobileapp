import type { CharacterPosition, CharacterResponse } from '@/apis/character.api';
import {
  CHARACTER_FLOWERS,
  getLevelStartExp,
  type CharacterLayerParams,
} from '@/components/character/characterAssets';

/** 서버가 이름을 주지 않을 때 쓰는 기본 캐릭터 이름 */
export const DEFAULT_CHARACTER_NAME = '마음이';

/** 캐릭터를 아직 못 불러왔을 때 그릴 기본 모습 (1레벨 새싹 · 기본 표정) */
export const DEFAULT_CHARACTER_LAYERS: CharacterLayerParams = { level: 1, expressionId: 1, flowerId: null };

/** 화면에서 쓰는 캐릭터 정보 (이미지 조립값 + 정보창 표시값) */
export interface CharacterProfile extends CharacterLayerParams {
  /** 캐릭터 이름 (예: 마음이) */
  name: string;
  /** 꽃·성장 단계를 붙인 이름 (예: 석산이 만개한 마음이) */
  title: string;
  /** 다음 단계까지 진행률 (0~100) */
  progress: number;
  hunger: number;
  dirtiness: number;
  /** 마이룸 바닥 위치 (바닥 상자의 왼쪽 위, 0~1). 아직 옮긴 적 없으면 null → 바닥 한가운데 */
  position: CharacterPosition | null;
}

/** 표정 변화(배고픔·꼬질함 표정)까지 반영해 그릴 때 쓰는 값. 캐릭터를 불러오기 전이면 배고픔·꼬질함이 없다 */
export type LivelyCharacterParams = CharacterLayerParams & Partial<Pick<CharacterProfile, 'hunger' | 'dirtiness'>>;

/** 앱에 보이는 상태 이름. 서버 값(hunger·dirtiness)은 높을수록 나쁘지만, 화면에서는 뒤집어 높을수록 좋게 보여 준다 */
export const STAT_LABELS = { fullness: '포만감', cleanliness: '청결도' } as const;

const clampStat = (value: number) => Math.min(Math.max(Math.round(value), 0), 100);

/** 포만감 = 100 - 배고픔 */
export function toFullness(hunger: number): number {
  return clampStat(100 - hunger);
}

/** 청결도 = 100 - 꼬질함 */
export function toCleanliness(dirtiness: number): number {
  return clampStat(100 - dirtiness);
}

/** 마지막 글자에 받침이 있으면 '이', 없으면 '가' */
export function subjectParticle(word: string): '이' | '가' {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return '가';
  return code % 28 === 0 ? '가' : '이';
}

/**
 * [꽃 이름] + [성장 단계] + [캐릭터 이름]
 * 1레벨 "새싹이 핀 마음이" / 2레벨 "석산이 자라는 마음이" / 3레벨 "석산 꽃봉오리가 달린 마음이" / 4레벨 "석산이 만개한 마음이"
 * 2~4레벨인데 꽃 정보가 없으면 캐릭터 이름만 쓴다.
 */
export function getCharacterTitle(level: number, name: string, flowerName: string | null): string {
  if (level <= 1) return `새싹이 핀 ${name}`;
  if (!flowerName) return name;
  if (level === 2) return `${flowerName}${subjectParticle(flowerName)} 자라는 ${name}`;
  if (level === 3) return `${flowerName} 꽃봉오리가 달린 ${name}`;
  return `${flowerName}${subjectParticle(flowerName)} 만개한 ${name}`;
}

/** 캐릭터 조회 응답 → 화면용 값. 꽃 에셋은 flowerId 기준 */
export function toCharacterProfile(res: CharacterResponse): CharacterProfile {
  const name = res.name?.trim() || DEFAULT_CHARACTER_NAME;
  const flowerId = res.currentFlower?.flowerId ?? null;
  const flowerName =
    res.currentFlower?.name ?? CHARACTER_FLOWERS.find((f) => f.id === flowerId)?.name ?? null;
  // exp·nextLevelExp 는 이번 꽃 누적값이라 현재 단계 시작값을 빼고 단계 안에서의 비율을 구한다
  const levelStartExp = getLevelStartExp(res.level);
  const levelSpan = res.nextLevelExp - levelStartExp;
  const progress =
    levelSpan > 0
      ? Math.min(Math.max(Math.round(((res.exp - levelStartExp) / levelSpan) * 100), 0), 100)
      : 100;

  return {
    name,
    title: getCharacterTitle(res.level, name, flowerName),
    level: res.level,
    expressionId: res.mood?.expressionId ?? DEFAULT_CHARACTER_LAYERS.expressionId,
    flowerId,
    progress,
    hunger: res.hunger,
    dirtiness: res.dirtiness,
    position: res.position ?? null,
  };
}
