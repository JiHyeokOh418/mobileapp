import type { ImageSourcePropType } from 'react-native';

import { CHARACTER_FLOWERS, CHARACTER_MAX_LEVEL, getStageLabel } from './characterAssets';
import { subjectParticle } from './characterProfile';

/**
 * 캐릭터 움직이는 에셋 (assets/images/character/anim, 원본은 design/character_anim/_half).
 * - 352×464 애니메이션 WebP, 50ms × 56프레임 = 2.8초, 1회 재생
 * - 3·4단계 애니메이션은 벚꽃뿐이라, 단계 상승은 꽃 종류와 상관없이 벚꽃으로 보여 준다
 *   (만개 → 새싹은 정적 꽃 그림이라 키우던 꽃 그대로)
 * - 키는 도착 단계, 값은 require 가 돌려주는 에셋 번호 (expo-image 의 source 로 그대로 넘긴다)
 */
const GROW_SOURCES: Record<number, number> = {
  2: require('@/assets/images/character/anim/grow/grow_1_sprout_to_2_young.webp'),
  3: require('@/assets/images/character/anim/grow/grow_2_young_to_3_bud.webp'),
  4: require('@/assets/images/character/anim/grow/grow_3_bud_to_4_bloom.webp'),
};

/** grow 애니메이션 한 번 재생 시간 (expo-image 에 재생 끝 이벤트가 없어 타이머로 쓴다) */
export const GROW_ANIM_DURATION_MS = 2800;

/**
 * 포인트 획득 때 마음이가 뛰어오르는 애니메이션 (352×534, 50ms × 44프레임 = 2.2초, 1회 재생). 키는 성장 단계.
 * 3·4단계는 벚꽃 그림뿐이다.
 */
const POINT_JUMP_SOURCES: Record<number, number> = {
  1: require('@/assets/images/character/anim/point_jump/point_jump_1_sprout.webp'),
  2: require('@/assets/images/character/anim/point_jump/point_jump_2_young.webp'),
  3: require('@/assets/images/character/anim/point_jump/point_jump_3_bud.webp'),
  4: require('@/assets/images/character/anim/point_jump/point_jump_4_bloom.webp'),
};

export const POINT_JUMP_DURATION_MS = 2200;

/** 벚꽃 꽃 id (3·4단계 애니메이션이 있는 유일한 꽃) */
const ANIMATED_FLOWER_ID = 1;

/**
 * 지금 캐릭터에 맞는 점프 애니메이션. 3·4단계인데 벚꽃이 아니면 그림이 달라지므로 null
 * (그때는 정적 캐릭터를 코드로 튀게 한다)
 */
export function getPointJumpSource(level: number, flowerId: number | null | undefined): number | null {
  if (level >= 3 && flowerId !== ANIMATED_FLOWER_ID) return null;
  return POINT_JUMP_SOURCES[level] ?? null;
}

/** 단계가 오를 때 보여 줄 문구 (도착 단계 기준) */
const GROW_MESSAGES: Record<number, string> = {
  2: '싹이 더 자랐어요!',
  3: '드디어 꽃봉오리가 맺혔어요',
  4: '꽃이 활짝 피었어요!',
};

/** 연출 내용. grow = 단계 상승(캐릭터 애니메이션), replant = 만개 → 새싹(꽃 그림만) */
export type LevelUpEffect =
  | { kind: 'grow'; source: number; title: string; caption: string; buttonLabel: string }
  | { kind: 'replant'; flowerImage: ImageSourcePropType; title: string; caption: string; buttonLabel: string };

/**
 * 레벨 변화 → 보여 줄 연출. 성장이 아니면 null.
 * 한 번에 여러 단계를 넘으면(드묾) 도착 단계로 오는 애니메이션만 보여 준다.
 * flowerIdBefore: 요청 전 키우던 꽃 (만개 → 새싹일 때 그 꽃 그림을 보여 준다. 모르면 벚꽃)
 */
export function getLevelUpEffect(before: number, after: number, flowerIdBefore: number | null): LevelUpEffect | null {
  if (before >= CHARACTER_MAX_LEVEL && after === 1) {
    const flower = CHARACTER_FLOWERS.find((f) => f.id === flowerIdBefore) ?? CHARACTER_FLOWERS[0];
    return {
      kind: 'replant',
      flowerImage: flower.bloom,
      title: `${flower.name}${subjectParticle(flower.name)} 피고 졌어요`,
      caption: '함께 피운 꽃은 마음 도감에 고이 남아 있어요.\n이제 새로운 꽃씨를 심어 볼까요?',
      buttonLabel: '새 꽃씨 심기',
    };
  }
  const source = GROW_SOURCES[after];
  if (after <= before || !source) return null;
  return {
    kind: 'grow',
    source,
    title: GROW_MESSAGES[after],
    caption: `${getStageLabel(after - 1)} → ${getStageLabel(after)}`,
    buttonLabel: '확인',
  };
}
