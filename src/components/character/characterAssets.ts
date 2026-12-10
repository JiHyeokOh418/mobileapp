import type { ImageSourcePropType } from 'react-native';

/**
 * 캐릭터 레이어 에셋 매핑.
 *
 * 모든 레이어는 같은 480×480 캔버스(꽃봉오리·만개는 @2x = 960)라서
 * 같은 크기 박스에 (0,0)으로 겹치기만 하면 조립된다.
 * 쌓는 순서(아래 → 위): body → expression → plant
 *
 * id 는 모두 DB 저장 순서 기준 1부터 시작.
 */

/**
 * 480 캔버스 중 캐릭터가 실제로 그려지는 영역 (모든 레벨·꽃 레이어의 합집합).
 * x 86~392, y 15~465 → 306×450 (가로:세로 = 0.68).
 * 이 영역 기준으로 잘라 보여주면 레벨이 바뀌어도 캐릭터 크기·발 위치가 그대로다.
 * CharacterFigure 의 aspect / 위치 클래스가 이 값에서 계산됨 (에셋이 바뀌면 같이 갱신).
 */
export const CHARACTER_FRAME = { x: 86, y: 15, width: 306, height: 450, canvas: 480 } as const;

export const CHARACTER_BODY: ImageSourcePropType = require('@/assets/images/character/base/body.png');

/** 표정 (DB 표정 id 1~10 순서) */
export const CHARACTER_EXPRESSIONS = [
  { id: 1, key: 'default', label: '기본', source: require('@/assets/images/character/expression/01_default.png') },
  { id: 2, key: 'happy', label: '웃는 눈', source: require('@/assets/images/character/expression/02_happy.png') },
  { id: 3, key: 'laugh', label: '활짝 웃음', source: require('@/assets/images/character/expression/03_laugh.png') },
  { id: 4, key: 'calm', label: '점눈', source: require('@/assets/images/character/expression/04_calm.png') },
  { id: 5, key: 'annoyed', label: '뚱한 반눈', source: require('@/assets/images/character/expression/05_annoyed.png') },
  { id: 6, key: 'sad', label: '슬픔', source: require('@/assets/images/character/expression/06_sad.png') },
  { id: 7, key: 'sleepy', label: '잠든 얼굴', source: require('@/assets/images/character/expression/07_sleepy.png') },
  { id: 8, key: 'surprised', label: '놀람', source: require('@/assets/images/character/expression/08_surprised.png') },
  { id: 9, key: 'content', label: '편안한 얼굴', source: require('@/assets/images/character/expression/09_content.png') },
  { id: 10, key: 'squint', label: '찡그린 눈', source: require('@/assets/images/character/expression/10_squint.png') },
] as const satisfies readonly { id: number; key: string; label: string; source: ImageSourcePropType }[];

export type CharacterExpressionKey = (typeof CHARACTER_EXPRESSIONS)[number]['key'];

/** 표정 key → DB 표정 id */
export function getExpressionId(key: CharacterExpressionKey): number {
  return CHARACTER_EXPRESSIONS.find((e) => e.key === key)!.id;
}

/** 1레벨 새싹 / 2레벨 생장 (꽃 종류 공통) */
const SPROUT: ImageSourcePropType = require('@/assets/images/character/base/sprout.png');
const GROWTH: ImageSourcePropType = require('@/assets/images/character/growth/stage2.png');

/** 꽃 종류 (DB 꽃 id 1~19 순서). bud = 3레벨 꽃봉오리, bloom = 4레벨 만개 */
export const CHARACTER_FLOWERS = [
  { id: 1, key: 'cherry', name: '벚꽃', season: '봄', bud: require('@/assets/images/character/bud/01_cherry.png'), bloom: require('@/assets/images/character/bloom/01_cherry.png') },
  { id: 2, key: 'tulip', name: '튤립', season: '봄', bud: require('@/assets/images/character/bud/02_tulip.png'), bloom: require('@/assets/images/character/bloom/02_tulip.png') },
  { id: 3, key: 'spicebush', name: '생강나무꽃', season: '봄', bud: require('@/assets/images/character/bud/03_spicebush.png'), bloom: require('@/assets/images/character/bloom/03_spicebush.png') },
  { id: 4, key: 'peony', name: '모란', season: '봄', bud: require('@/assets/images/character/bud/04_peony.png'), bloom: require('@/assets/images/character/bloom/04_peony.png') },
  { id: 5, key: 'hydrangea', name: '수국', season: '여름', bud: require('@/assets/images/character/bud/05_hydrangea.png'), bloom: require('@/assets/images/character/bloom/05_hydrangea.png') },
  { id: 6, key: 'sunflower', name: '해바라기', season: '여름', bud: require('@/assets/images/character/bud/06_sunflower.png'), bloom: require('@/assets/images/character/bloom/06_sunflower.png') },
  { id: 7, key: 'lotus', name: '연꽃', season: '여름', bud: require('@/assets/images/character/bud/07_lotus.png'), bloom: require('@/assets/images/character/bloom/07_lotus.png') },
  { id: 8, key: 'trumpet_creeper', name: '능소화', season: '여름', bud: require('@/assets/images/character/bud/08_trumpet_creeper.png'), bloom: require('@/assets/images/character/bloom/08_trumpet_creeper.png') },
  { id: 9, key: 'cosmos', name: '코스모스', season: '가을', bud: require('@/assets/images/character/bud/09_cosmos.png'), bloom: require('@/assets/images/character/bloom/09_cosmos.png') },
  { id: 10, key: 'chrysanthemum', name: '국화', season: '가을', bud: require('@/assets/images/character/bud/10_chrysanthemum.png'), bloom: require('@/assets/images/character/bloom/10_chrysanthemum.png') },
  { id: 11, key: 'spider_lily', name: '석산', season: '가을', bud: require('@/assets/images/character/bud/11_spider_lily.png'), bloom: require('@/assets/images/character/bloom/11_spider_lily.png') },
  { id: 12, key: 'gujeolcho', name: '구절초', season: '가을', bud: require('@/assets/images/character/bud/12_gujeolcho.png'), bloom: require('@/assets/images/character/bloom/12_gujeolcho.png') },
  { id: 13, key: 'camellia', name: '동백꽃', season: '겨울', bud: require('@/assets/images/character/bud/13_camellia.png'), bloom: require('@/assets/images/character/bloom/13_camellia.png') },
  { id: 14, key: 'adonis', name: '복수초', season: '겨울', bud: require('@/assets/images/character/bud/14_adonis.png'), bloom: require('@/assets/images/character/bloom/14_adonis.png') },
  { id: 15, key: 'daffodil', name: '수선화', season: '겨울', bud: require('@/assets/images/character/bud/15_daffodil.png'), bloom: require('@/assets/images/character/bloom/15_daffodil.png') },
  { id: 16, key: 'lisianthus', name: '꽃도라지', season: '사계절', bud: require('@/assets/images/character/bud/16_lisianthus.png'), bloom: require('@/assets/images/character/bloom/16_lisianthus.png') },
  { id: 17, key: 'geranium', name: '제라늄', season: '사계절', bud: require('@/assets/images/character/bud/17_geranium.png'), bloom: require('@/assets/images/character/bloom/17_geranium.png') },
  { id: 18, key: 'salvia', name: '깨꽃', season: '사계절', bud: require('@/assets/images/character/bud/18_salvia.png'), bloom: require('@/assets/images/character/bloom/18_salvia.png') },
  { id: 19, key: 'periwinkle', name: '일일초', season: '사계절', bud: require('@/assets/images/character/bud/19_periwinkle.png'), bloom: require('@/assets/images/character/bloom/19_periwinkle.png') },
] as const satisfies readonly {
  id: number;
  key: string;
  name: string;
  season: string;
  bud: ImageSourcePropType;
  bloom: ImageSourcePropType;
}[];

/** 레벨별 성장 단계 이름 */
export const CHARACTER_STAGE_LABELS: Record<number, string> = {
  1: '새싹',
  2: '생장',
  3: '꽃봉오리',
  4: '만개',
};

export const CHARACTER_MAX_LEVEL = 4;

/**
 * 단계가 시작되는 이번 꽃 누적 경험치 (인덱스 i = (i+1)단계). 백엔드 myroom_service.CHARACTER_LEVEL_EXP 와 같은 값.
 * 서버 exp 는 단계가 올라도 0으로 돌아가지 않는 누적값이라, 진행바는 이 시작값을 빼서 계산한다.
 * 서버 값이 바뀌면 같이 바꿀 것. (4단계 끝 = 다시 심는 값은 서버 nextLevelExp 를 그대로 쓴다)
 */
export const CHARACTER_LEVEL_EXP = [0, 150, 400, 750] as const;

/** 현재 단계가 시작된 누적 경험치 */
export function getLevelStartExp(level: number): number {
  return CHARACTER_LEVEL_EXP[Math.min(Math.max(level, 1), CHARACTER_MAX_LEVEL) - 1];
}

export function getStageLabel(level: number): string {
  return CHARACTER_STAGE_LABELS[level] ?? CHARACTER_STAGE_LABELS[1];
}

/** 다음 레벨. 성장은 순환 구조라 최고 레벨(만개)에서 경험치를 채우면 다시 1레벨(새싹)이 된다 */
export function getNextLevel(level: number): number {
  return level >= CHARACTER_MAX_LEVEL ? 1 : level + 1;
}

/** 다음 단계 이름 (만개 다음은 새싹) */
export function getNextStageLabel(level: number): string {
  return getStageLabel(getNextLevel(level));
}

/** 레벨 변화가 성장인지 판단. 만개 → 새싹으로 돌아가는 것도 성장으로 본다 */
export function isLevelUp(before: number, after: number): boolean {
  return after > before || (before >= CHARACTER_MAX_LEVEL && after === 1);
}

export interface CharacterLayerParams {
  level: number;
  expressionId: number;
  /** 3·4레벨에서만 사용. 1·2레벨은 꽃 종류와 무관 */
  flowerId?: number | null;
}

export interface CharacterLayers {
  body: ImageSourcePropType;
  expression: ImageSourcePropType;
  /** 머리 위 식물. 3·4레벨인데 flowerId 가 없거나 잘못되면 2레벨 생장으로 대체 */
  plant: ImageSourcePropType;
}

function getExpressionSource(expressionId: number): ImageSourcePropType {
  return (CHARACTER_EXPRESSIONS.find((e) => e.id === expressionId) ?? CHARACTER_EXPRESSIONS[0]).source;
}

function getPlantSource(level: number, flowerId?: number | null): ImageSourcePropType {
  if (level <= 1) return SPROUT;
  if (level === 2) return GROWTH;
  const flower = CHARACTER_FLOWERS.find((f) => f.id === flowerId);
  if (!flower) return GROWTH;
  return level === 3 ? flower.bud : flower.bloom;
}

/** 백엔드 값(레벨·표정 id·꽃 id) → 조립용 레이어 이미지 */
export function getCharacterLayers({ level, expressionId, flowerId }: CharacterLayerParams): CharacterLayers {
  return {
    body: CHARACTER_BODY,
    expression: getExpressionSource(expressionId),
    plant: getPlantSource(level, flowerId),
  };
}
