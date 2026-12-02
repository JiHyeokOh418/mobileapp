/**
 * 아이템 사용 mock — interaction.api.ts 의 InteractionApi 와 같은 모양으로 응답한다.
 * 보유 개수(mocks/items.ts)와 캐릭터 상태(mocks/character.ts)를 실제로 바꾸고,
 * 서버처럼 사용할 수 없으면 ApiError(400, 안내 문구)를 던진다.
 * 경험치·레벨업 규칙은 임시값이다 (서버 규칙과 다를 수 있음).
 */
import type { InteractionApi } from '@/apis/interaction.api';
import { ApiError } from '@/apis/client';
import { isBasicItem } from '@/components/item/itemAssets';
import { getMockCharacter, updateMockCharacter } from '@/mocks/character';
import { getMockItem, getOwnedQuantity, MOCK_ACCOUNT_LEVEL, removeFromInventory } from '@/mocks/items';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const MOCK_EXP_PER_USE = 10;
const MOCK_MAX_LEVEL = 4;
/** 3레벨(꽃봉오리)이 될 때 정해지는 꽃 (임시: 석산) */
const MOCK_FLOWER = { flowerId: 11, flowerNo: 11, name: '석산' };
const GROWTH_BY_LEVEL = ['sprout', 'growth', 'bud', 'bloom'];

export const mockInteractionApi: InteractionApi = {
  useItem: async ({ itemId }) => {
    await delay(300);
    const item = getMockItem(itemId);
    if (!item) throw new ApiError(404, '존재하지 않는 아이템입니다.');
    if (item.category !== 'snack' && item.category !== 'care') throw new ApiError(400, '사용할 수 없는 아이템입니다.');
    // 기본 먹이기·씻기기(id 1, 2)는 개수 제한 없이 쓸 수 있다
    const basic = isBasicItem(itemId);
    if (!basic && getOwnedQuantity(itemId) <= 0) throw new ApiError(400, '가지고 있지 않은 아이템입니다.');

    const prev = getMockCharacter();
    let { hunger, dirtiness } = prev;
    if (item.category === 'snack') {
      if (hunger <= 0) throw new ApiError(400, '아직 배고프지 않아요');
      hunger = Math.max(0, hunger - (item.hungerRestore ?? 0));
    } else {
      if (dirtiness <= 0) throw new ApiError(400, '아직 깨끗해요');
      dirtiness = Math.max(0, dirtiness - (item.dirtinessRestore ?? 0));
    }

    if (!basic) removeFromInventory(itemId, 1);

    let { level, exp, currentFlower } = prev;
    exp += MOCK_EXP_PER_USE;
    if (level < MOCK_MAX_LEVEL && exp >= prev.nextLevelExp) {
      exp -= prev.nextLevelExp;
      level += 1;
      if (level >= 3 && !currentFlower) currentFlower = MOCK_FLOWER;
    }
    const bloomed = level === MOCK_MAX_LEVEL && prev.level < MOCK_MAX_LEVEL;

    updateMockCharacter({ hunger, dirtiness, level, exp, currentFlower });

    return {
      actionType: item.category === 'snack' ? 'feed' : 'wash',
      expGained: MOCK_EXP_PER_USE,
      hunger,
      dirtiness,
      accountLevel: MOCK_ACCOUNT_LEVEL,
      accountExp: 0,
      accountLevelUp: false,
      characterLevel: level,
      characterExp: exp,
      growth: GROWTH_BY_LEVEL[level - 1] ?? 'sprout',
      bloomedFlowerId: bloomed ? currentFlower?.flowerId : null,
      bloomedFlowerNo: bloomed ? currentFlower?.flowerNo : null,
      newFlowerRegistered: bloomed,
      currentFlower,
      remainingQuantity: basic ? null : getOwnedQuantity(itemId),
      playCountToday: null,
    };
  },
};
