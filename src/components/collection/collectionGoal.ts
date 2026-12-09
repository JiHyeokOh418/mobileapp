import type { ImageSourcePropType } from 'react-native';

import type { ExpressionCollectionResponse, FlowerCollectionResponse, SnackCollectionResponse } from '@/apis/collection.api';
import type { Season, ShopResponse } from '@/apis/shop.api';
import { CHARACTER_FLOWERS, CHARACTER_LEVEL_EXP, CHARACTER_MAX_LEVEL, getLevelStartExp } from '@/components/character/characterAssets';
import type { CharacterProfile } from '@/components/character/characterProfile';
import type { BookSticker } from '@/components/collection/StickerBook';
import { getItemImage } from '@/components/item/itemAssets';

/** 도감 메인 아래 카드 한 장 (꽃 = 지금 키우는 꽃, 표정 = 오늘의 표정, 간식 = 이번 계절 간식) */
export interface CollectionGoal {
  /** 영문 머리글 (NOW GROWING 등) */
  eyebrow: string;
  title: string;
  /** 두 줄 설명. strong 은 굵게 보여 줄 낱말, after 는 그 뒤에 이어지는 말 */
  lines: { text: string; strong?: string; after?: string }[];
  /** 0 ~ 1 */
  progress: number;
  progressText: string;
  /**
   * 있으면 한 줄 진행 바 대신 단계 칸(total 칸)으로 보여 준다.
   * filled = 다다른 단계 수 (칸이 꽉 참), partial = 다음 칸이 차오른 정도 (0~1)
   */
  steps?: { total: number; filled: number; partial: number };
  /** 왼쪽 그림 */
  visual: { sticker: BookSticker; silhouette: boolean } | { image: ImageSourcePropType; silhouette: boolean } | null;
  /** 그림 오른쪽 위 표시: 아직 모르는 것 = "?", 오늘 정해진 것 = "오늘" */
  badge: '?' | '오늘' | null;
}

/** 도감에서만 쓰는 꽃 성장 단계 문장 (앱 공통 단계 이름 '생장' 은 낯설 수 있어 상태를 풀어 쓴다) */
const FLOWER_STAGE_SENTENCES: Record<number, string> = {
  1: '새싹이 돋았어요',
  2: '쑥쑥 자라는 중이에요',
  3: '꽃봉오리가 맺혔어요',
  4: '꽃이 활짝 피었어요',
};

const SEASON_LABEL: Record<Season, string> = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울', common: '사계절' };

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

/** 숫자 뒤 조사 이/가 (읽는 소리 기준: 1 일이, 5 오가, 10 십이 …) */
const subjectAfterNumber = (n: number) => (n % 10 === 0 ? '이' : ['', '이', '가', '이', '가', '가', '이', '이', '이', '가'][n % 10]);

/**
 * 꽃: 마음이마다 지금 키우는 꽃이 정해져 있고, 최고 단계(만개)가 되면 그 꽃이 도감에 등록된다 (백엔드 myroom_service).
 * 진행률 = 새싹(1) → 만개(최고 레벨) 전체 경험치 중 어디까지 왔는지.
 * 단계마다 필요한 경험치가 달라서(새싹 150 · 생장 250 · 꽃봉오리 350) 단계 진행률을 누적 경험치로 바꿔 계산한다
 */
export function getFlowerGoal(character: CharacterProfile | undefined, flowers: FlowerCollectionResponse | undefined): CollectionGoal | null {
  if (!character) return null;
  const flower = CHARACTER_FLOWERS.find((f) => f.id === character.flowerId) ?? null;
  const collected = flowers?.flowers.find((f) => f.flowerId === character.flowerId)?.collected ?? false;
  const bloomed = character.level >= CHARACTER_MAX_LEVEL;
  const bloomExp = CHARACTER_LEVEL_EXP[CHARACTER_MAX_LEVEL - 1];
  const stageStart = getLevelStartExp(character.level);
  const stageEnd = getLevelStartExp(character.level + 1);
  const exp = stageStart + ((stageEnd - stageStart) * character.progress) / 100;
  const progress = bloomed ? 1 : clamp01(exp / bloomExp);
  return {
    eyebrow: 'NOW GROWING',
    title: '지금 키우고 있는 꽃',
    lines: bloomed
      ? [{ text: '꽃이 활짝 피었어요!' }, { text: '도감에서 확인해 보세요' }]
      : [{ text: '마음이가 ', strong: '만개', after: ' 단계까지 자라면' }, { text: '이 꽃이 도감에 피어요' }],
    progress,
    // 퍼센트 대신 4단계 칸 + 지금 단계 문장
    progressText: FLOWER_STAGE_SENTENCES[Math.min(Math.max(character.level, 1), CHARACTER_MAX_LEVEL)],
    steps: {
      total: CHARACTER_MAX_LEVEL,
      filled: Math.min(character.level, CHARACTER_MAX_LEVEL),
      partial: bloomed ? 0 : character.progress / 100,
    },
    // 피기 전에는 무슨 꽃인지 실루엣으로만 (이미 모은 꽃이면 그대로 보여 준다)
    visual: flower ? { sticker: { kind: 'flower', flowerId: flower.id }, silhouette: !collected && !bloomed } : null,
    badge: collected || bloomed ? null : '?',
  };
}

/**
 * 표정: 조건 없이 날짜가 바뀌면 기분 표정 중 하나가 랜덤으로 "오늘의 기분"이 되고 그때 도감에 등록된다 (백엔드 _refresh_mood).
 * 그래서 다음 표정을 미리 보여 줄 수 없고, 오늘 정해진 표정을 보여 준다
 */
export function getFaceGoal(character: CharacterProfile | undefined, expressions: ExpressionCollectionResponse | undefined): CollectionGoal | null {
  if (!character || !expressions) return null;
  const today = expressions.expressions.find((e) => e.expressionId === character.expressionId);
  const missing = expressions.totalCount - expressions.collectedCount;
  return {
    eyebrow: "TODAY'S FACE",
    title: today ? `오늘의 표정 · ${today.name}` : '오늘의 표정',
    lines: [{ text: '매일 마음이를 찾아오면' }, { text: '오늘의 기분 표정이 정해져요' }],
    progress: expressions.totalCount > 0 ? expressions.collectedCount / expressions.totalCount : 0,
    progressText:
      missing > 0
        ? `${expressions.collectedCount} / ${expressions.totalCount} · 못 만난 표정 ${missing}개`
        : `${expressions.collectedCount} / ${expressions.totalCount} · 다 모았어요`,
    visual: {
      sticker: { kind: 'expression', expressionId: character.expressionId, level: character.level, flowerId: character.flowerId ?? null },
      silhouette: false,
    },
    badge: '오늘',
  };
}

/**
 * 간식: 계절마다 간식이 있고, 해금 레벨이 되면 상점에서 사서 도감에 담는다.
 * 이번 계절 간식 중 아직 못 모은 것: 지금 살 수 있는 것(가장 싼 것) → 없으면 가장 먼저 열리는 것
 */
export function getSnackGoal(shop: ShopResponse | undefined, snacks: SnackCollectionResponse | undefined): CollectionGoal | null {
  if (!shop || !snacks) return null;
  const season = SEASON_LABEL[shop.season];
  const collectedIds = new Set(snacks.items.filter((s) => s.collected).map((s) => s.itemId));
  const candidates = shop.items.filter((item) => item.category === 'snack' && item.season === shop.season && !collectedIds.has(item.itemId));

  if (candidates.length === 0) {
    return {
      eyebrow: 'NEXT SNACK',
      title: `${season} 간식을 다 모았어요`,
      lines: [{ text: '다음 계절에 새 간식이' }, { text: '상점에 들어와요' }],
      progress: 1,
      progressText: '완료',
      visual: null,
      badge: null,
    };
  }

  const buyable = candidates.filter((item) => !item.locked).sort((a, b) => a.price - b.price)[0];
  const target = buyable ?? [...candidates].sort((a, b) => (a.unlockLevel ?? 0) - (b.unlockLevel ?? 0))[0];
  const image = getItemImage(target.itemId);
  const visual = image ? { image, silhouette: true } : null;

  if (buyable) {
    return {
      eyebrow: 'NEXT SNACK',
      title: `이번 ${season} 간식`,
      lines: [{ text: '상점에서 ', strong: `${target.price}P`, after: '로 살 수 있어요' }, { text: '구매 후 마음이에게 주면 도감에 담겨요' }],
      progress: target.price > 0 ? clamp01(shop.pointBalance / target.price) : 1,
      progressText: `내 포인트 ${shop.pointBalance} / ${target.price}P`,
      visual,
      badge: '?',
    };
  }
  const unlockLevel = target.unlockLevel ?? 1;
  return {
    eyebrow: 'NEXT SNACK',
    title: `이번 ${season} 간식`,
    lines: [
      { text: '계정이 ', strong: `레벨 ${unlockLevel}`, after: `${subjectAfterNumber(unlockLevel)} 되면 상점에서 열려요` },
      { text: '구매 후 마음이에게 주면 도감에 담겨요' },
    ],
    progress: clamp01(shop.accountLevel / unlockLevel),
    progressText: `레벨 ${shop.accountLevel} / ${unlockLevel}`,
    visual,
    badge: '?',
  };
}
