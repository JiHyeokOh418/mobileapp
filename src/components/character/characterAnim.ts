import type { ImageSourcePropType } from 'react-native';

import {
  CHARACTER_FLOWERS,
  CHARACTER_MAX_LEVEL,
  getStageLabel,
  type CharacterLayerParams,
} from './characterAssets';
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

/** 3·4단계 애니메이션이 있는 꽃 (CHARACTER_FLOWERS 첫 항목 = 벚꽃) */
const CHERRY_FLOWER_ID = CHARACTER_FLOWERS[0].id;

/**
 * 가만히 있을 때 움직이는 캐릭터 (assets/images/character/anim/idle, 원본은 assets/webps 의 @2x 를 절반으로 줄임).
 * - 352×464 애니메이션 WebP, 50ms × 80프레임 = 4초, 계속 반복
 * - 단계(1~4) × 표정(id 1~10). 값은 단계별 표정 순서(CHARACTER_EXPRESSIONS 와 같은 순서)
 * - 3·4단계는 벚꽃뿐이라 다른 꽃은 정적 그림(CharacterFigure 레이어)으로 보여 준다
 */
const IDLE_SOURCES: Record<number, number[]> = {
  1: [
    require('@/assets/images/character/anim/idle/idle_1_sprout_01_default.webp'),
    require('@/assets/images/character/anim/idle/idle_1_sprout_02_happy.webp'),
    require('@/assets/images/character/anim/idle/idle_1_sprout_03_laugh.webp'),
    require('@/assets/images/character/anim/idle/idle_1_sprout_04_calm.webp'),
    require('@/assets/images/character/anim/idle/idle_1_sprout_05_annoyed.webp'),
    require('@/assets/images/character/anim/idle/idle_1_sprout_06_sad.webp'),
    require('@/assets/images/character/anim/idle/idle_1_sprout_07_sleepy.webp'),
    require('@/assets/images/character/anim/idle/idle_1_sprout_08_surprised.webp'),
    require('@/assets/images/character/anim/idle/idle_1_sprout_09_content.webp'),
    require('@/assets/images/character/anim/idle/idle_1_sprout_10_squint.webp'),
  ],
  2: [
    require('@/assets/images/character/anim/idle/idle_2_young_01_default.webp'),
    require('@/assets/images/character/anim/idle/idle_2_young_02_happy.webp'),
    require('@/assets/images/character/anim/idle/idle_2_young_03_laugh.webp'),
    require('@/assets/images/character/anim/idle/idle_2_young_04_calm.webp'),
    require('@/assets/images/character/anim/idle/idle_2_young_05_annoyed.webp'),
    require('@/assets/images/character/anim/idle/idle_2_young_06_sad.webp'),
    require('@/assets/images/character/anim/idle/idle_2_young_07_sleepy.webp'),
    require('@/assets/images/character/anim/idle/idle_2_young_08_surprised.webp'),
    require('@/assets/images/character/anim/idle/idle_2_young_09_content.webp'),
    require('@/assets/images/character/anim/idle/idle_2_young_10_squint.webp'),
  ],
  3: [
    require('@/assets/images/character/anim/idle/idle_3_bud_01_default.webp'),
    require('@/assets/images/character/anim/idle/idle_3_bud_02_happy.webp'),
    require('@/assets/images/character/anim/idle/idle_3_bud_03_laugh.webp'),
    require('@/assets/images/character/anim/idle/idle_3_bud_04_calm.webp'),
    require('@/assets/images/character/anim/idle/idle_3_bud_05_annoyed.webp'),
    require('@/assets/images/character/anim/idle/idle_3_bud_06_sad.webp'),
    require('@/assets/images/character/anim/idle/idle_3_bud_07_sleepy.webp'),
    require('@/assets/images/character/anim/idle/idle_3_bud_08_surprised.webp'),
    require('@/assets/images/character/anim/idle/idle_3_bud_09_content.webp'),
    require('@/assets/images/character/anim/idle/idle_3_bud_10_squint.webp'),
  ],
  4: [
    require('@/assets/images/character/anim/idle/idle_4_bloom_01_default.webp'),
    require('@/assets/images/character/anim/idle/idle_4_bloom_02_happy.webp'),
    require('@/assets/images/character/anim/idle/idle_4_bloom_03_laugh.webp'),
    require('@/assets/images/character/anim/idle/idle_4_bloom_04_calm.webp'),
    require('@/assets/images/character/anim/idle/idle_4_bloom_05_annoyed.webp'),
    require('@/assets/images/character/anim/idle/idle_4_bloom_06_sad.webp'),
    require('@/assets/images/character/anim/idle/idle_4_bloom_07_sleepy.webp'),
    require('@/assets/images/character/anim/idle/idle_4_bloom_08_surprised.webp'),
    require('@/assets/images/character/anim/idle/idle_4_bloom_09_content.webp'),
    require('@/assets/images/character/anim/idle/idle_4_bloom_10_squint.webp'),
  ],
};

/**
 * 한 번 뛰는 캐릭터 (assets/images/character/anim/point_jump). 터치·포인트 획득(홈 캐릭터, 포인트 획득 배너) 공용.
 * - 352×534 애니메이션 WebP, 50ms × 44프레임 = 2.2초, 1회 재생
 * - idle 캔버스 위에 70px 를 더한 캔버스 (가로 위치·배율은 idle 과 같다)
 */
const POINT_JUMP_SOURCES: Record<number, number> = {
  1: require('@/assets/images/character/anim/point_jump/point_jump_1_sprout.webp'),
  2: require('@/assets/images/character/anim/point_jump/point_jump_2_young.webp'),
  3: require('@/assets/images/character/anim/point_jump/point_jump_3_bud.webp'),
  4: require('@/assets/images/character/anim/point_jump/point_jump_4_bloom.webp'),
};

/**
 * point_jump 를 보여 주는 시간. 그림 길이(2.2초)보다 짧게 잡는다.
 * - 그림 끝에 맞추면, 평소 그림으로 바꾸기 전에 그림이 처음부터 다시 재생돼(Android 는 1회 재생 설정을 무시할 수 있음)
 *   시작의 웅크리는 동작(2~6 프레임)이 잠깐 보여 캐릭터가 아래로 내려갔다 올라오는 것처럼 보인다
 * - 32 프레임(1.6초) 뒤로는 평소 자세 그대로라, 그 사이(38 프레임)에 바꾼다
 */
export const POINT_JUMP_DURATION_MS = 1900;

/** 움직이는 그림이 있는 단계·꽃인지 (3·4단계는 벚꽃뿐) */
function hasAnim(level: number, flowerId: number | null | undefined): boolean {
  return level < 3 || flowerId === CHERRY_FLOWER_ID;
}

function clampLevel(level: number): number {
  return Math.min(Math.max(level, 1), CHARACTER_MAX_LEVEL);
}

/** 움직이는 캐릭터 그림. 없으면(벚꽃이 아닌 3·4단계) null */
export function getIdleAnimSource({ level, expressionId, flowerId }: CharacterLayerParams): number | null {
  if (!hasAnim(level, flowerId)) return null;
  const sources = IDLE_SOURCES[clampLevel(level)];
  return sources[expressionId - 1] ?? sources[0];
}

/**
 * 지금 캐릭터에 맞는 점프 애니메이션 (터치·포인트 획득). 3·4단계인데 벚꽃이 아니면 그림이 달라지므로 null
 * (그때는 정적 캐릭터를 코드로 튀게 하거나 표정만 바꾼다)
 */
export function getPointJumpSource(level: number, flowerId: number | null | undefined): number | null {
  return hasAnim(level, flowerId) ? POINT_JUMP_SOURCES[clampLevel(level)] : null;
}

/** grow 애니메이션 한 번 재생 시간 (expo-image 에 재생 끝 이벤트가 없어 타이머로 쓴다) */
export const GROW_ANIM_DURATION_MS = 2800;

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
