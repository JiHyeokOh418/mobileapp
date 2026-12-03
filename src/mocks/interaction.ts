/**
 * 상호작용 mock (아이템 사용·놀아주기) — interaction.api.ts 의 InteractionApi 와 같은 모양으로 응답한다.
 * 보유 개수(mocks/items.ts)와 캐릭터 상태(mocks/character.ts)를 실제로 바꾸고,
 * 서버처럼 할 수 없으면 ApiError(400, 안내 문구)를 던진다.
 * 경험치·레벨업·놀아주기 효과와 400 문구는 임시값이다 (서버 규칙과 다를 수 있음).
 */
import type { CharacterResponse } from '@/apis/character.api';
import { ApiError } from '@/apis/client';
import type { InteractionApi, InteractionResponse } from '@/apis/interaction.api';
import { isBasicItem } from '@/components/item/itemAssets';
import { getMockCharacter, updateMockCharacter } from '@/mocks/character';
import { getMockItem, getOwnedQuantity, MOCK_ACCOUNT_LEVEL, removeFromInventory } from '@/mocks/items';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const MOCK_EXP_PER_ACTION = 10;
/** 서버의 하루 놀아주기 제한(3번)을 흉내 낸다. interaction.api.ts 는 이 파일을 import 하므로 값은 따로 둔다 */
const MOCK_PLAY_DAILY_LIMIT = 3;
const MOCK_MAX_LEVEL = 4;
/** 놀고 나면 배고파지고 더러워진다 (임시값) */
const MOCK_PLAY_HUNGER_GAIN = 10;
const MOCK_PLAY_DIRTINESS_GAIN = 10;
const MOCK_STAT_MAX = 100;
/** 3레벨(꽃봉오리)이 될 때 정해지는 꽃 (임시: 석산) */
const MOCK_FLOWER = { flowerId: 11, flowerNo: 11, name: '석산' };
const GROWTH_BY_LEVEL = ['sprout', 'growth', 'bud', 'bloom'];

/** 오늘 놀아준 횟수 (날짜가 바뀌면 0부터) */
let play = { dateKey: '', count: 0 };
const todayKey = () => new Date().toDateString();

/** 배고픔·더러움 변경 + 경험치·레벨업을 반영하고 공통 응답을 만든다 */
function applyAction(
  actionType: string,
  stats: Pick<CharacterResponse, 'hunger' | 'dirtiness'>,
  extra: Pick<InteractionResponse, 'remainingQuantity' | 'playCountToday'>,
): InteractionResponse {
  const prev = getMockCharacter();
  let { level, exp, currentFlower } = prev;
  exp += MOCK_EXP_PER_ACTION;
  if (level < MOCK_MAX_LEVEL && exp >= prev.nextLevelExp) {
    exp -= prev.nextLevelExp;
    level += 1;
    if (level >= 3 && !currentFlower) currentFlower = MOCK_FLOWER;
  }
  const bloomed = level === MOCK_MAX_LEVEL && prev.level < MOCK_MAX_LEVEL;

  updateMockCharacter({ ...stats, level, exp, currentFlower });

  return {
    actionType,
    expGained: MOCK_EXP_PER_ACTION,
    hunger: stats.hunger,
    dirtiness: stats.dirtiness,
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
    ...extra,
  };
}

export const mockInteractionApi: InteractionApi = {
  useItem: async ({ itemId }) => {
    await delay(300);
    const item = getMockItem(itemId);
    if (!item) throw new ApiError(404, '존재하지 않는 아이템입니다.');
    if (item.category !== 'snack' && item.category !== 'care') throw new ApiError(400, '사용할 수 없는 아이템입니다.');
    // 기본 먹이기·씻기기(id 1, 2)는 개수 제한 없이 쓸 수 있다
    const basic = isBasicItem(itemId);
    if (!basic && getOwnedQuantity(itemId) <= 0) throw new ApiError(400, '가지고 있지 않은 아이템입니다.');

    let { hunger, dirtiness } = getMockCharacter();
    if (item.category === 'snack') {
      if (hunger <= 0) throw new ApiError(400, '아직 배고프지 않아요');
      hunger = Math.max(0, hunger - (item.hungerRestore ?? 0));
    } else {
      if (dirtiness <= 0) throw new ApiError(400, '아직 깨끗해요');
      dirtiness = Math.max(0, dirtiness - (item.dirtinessRestore ?? 0));
    }

    if (!basic) removeFromInventory(itemId, 1);

    return applyAction(
      item.category === 'snack' ? 'feed' : 'wash',
      { hunger, dirtiness },
      { remainingQuantity: basic ? null : getOwnedQuantity(itemId), playCountToday: null },
    );
  },

  play: async () => {
    await delay(300);
    if (play.dateKey !== todayKey()) play = { dateKey: todayKey(), count: 0 };
    if (play.count >= MOCK_PLAY_DAILY_LIMIT) throw new ApiError(400, '오늘은 충분히 놀았어요. 내일 또 놀아 주세요');
    play = { ...play, count: play.count + 1 };

    const { hunger, dirtiness } = getMockCharacter();
    return applyAction(
      'play',
      {
        hunger: Math.min(MOCK_STAT_MAX, hunger + MOCK_PLAY_HUNGER_GAIN),
        dirtiness: Math.min(MOCK_STAT_MAX, dirtiness + MOCK_PLAY_DIRTINESS_GAIN),
      },
      { remainingQuantity: null, playCountToday: play.count },
    );
  },
};
