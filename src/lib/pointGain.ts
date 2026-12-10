import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';

import { careTaskApi, type TodayCareTask } from '@/apis/careTask.api';
import type { MyUser } from '@/apis/user.api';
import { TODAY_CARE_TASK_QUERY_KEY } from '@/hooks/useCareTask';
import { ME_QUERY_KEY } from '@/hooks/useMe';
import { queryClient } from '@/providers/ReactQueryProvider';
import usePointGainStore from '@/stores/usePointGainStore';

/**
 * 포인트 획득 감지.
 * 서버는 미션 달성 포인트를 각 기능의 응답(일기·상담·마음 기록·놀아주기)에 담지 않지만,
 * 응답을 보내기 전에 적립을 끝낸다. 그래서 요청이 성공한 뒤 오늘 일일목표를 다시 불러와
 * 마지막으로 본 값(AsyncStorage)과 비교하면 방금 받은 포인트를 알 수 있다.
 */

/** 마지막으로 확인한 오늘 일일목표 상태 */
interface Snapshot {
  /** YYYY-MM-DD (서버 today) */
  date: string;
  earnedToday: number;
  completedIds: number[];
  bonusReceived: boolean;
}

const STORAGE_PREFIX = 'pointGain:snapshot';

/** 기기에서 계정을 바꿔도 섞이지 않게 사용자별로 저장한다 */
function storageKey(): string {
  const userId = queryClient.getQueryData<MyUser>(ME_QUERY_KEY)?.id;
  return `${STORAGE_PREFIX}:${userId ?? 'unknown'}`;
}

async function loadSnapshot(key: string): Promise<Snapshot | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Snapshot) : null;
  } catch {
    return null;
  }
}

function toSnapshot(today: TodayCareTask): Snapshot {
  return {
    date: today.today,
    earnedToday: today.earnedToday,
    completedIds: today.missions.filter((m) => m.isCompleted).map((m) => m.missionId),
    bonusReceived: today.bonusReceived,
  };
}

/** 기기 기준 오늘 (KST, YYYY-MM-DD) */
const kstToday = () => new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

let nextGainId = 1;

interface CheckOptions {
  /** 이 미션 때문에 확인하는데 오늘 이미 달성했으면 다시 불러오지 않는다 (상담처럼 메시지마다 부르는 곳) */
  missionId?: number;
  /** 배너를 늦게 띄울 시간 (상담: 답변 말풍선이 먼저 보이게) */
  delayMs?: number;
  /** 이미 불러온 일일목표 (홈). 없으면 새로 불러온다 */
  data?: TodayCareTask;
}

async function run({ missionId, delayMs, data }: CheckOptions): Promise<void> {
  const key = storageKey();
  const prev = await loadSnapshot(key);

  if (missionId !== undefined && prev?.date === kstToday() && prev.completedIds.includes(missionId)) return;

  // staleTime 0 으로 새로 불러오면서 캐시도 갱신한다 (홈 목록·오늘 모은 포인트에도 바로 반영)
  const today =
    data ?? (await queryClient.fetchQuery<TodayCareTask>({ queryKey: TODAY_CARE_TASK_QUERY_KEY, queryFn: careTaskApi.getToday, staleTime: 0 }));

  // 처음이거나 날짜가 바뀌었으면 0 에서 시작 (그날 첫 접속 10P 도 배너로 보여 준다)
  const base: Snapshot =
    prev && prev.date === today.today ? prev : { date: today.today, earnedToday: 0, completedIds: [], bonusReceived: false };

  await AsyncStorage.setItem(key, JSON.stringify(toSnapshot(today))).catch(() => undefined);

  const total = today.earnedToday - base.earnedToday;
  const missions = today.missions
    .filter((m) => m.isCompleted && !base.completedIds.includes(m.missionId))
    .map((m) => ({ name: m.name, point: m.rewardPoint }));
  const bonusPoint = today.bonusReceived && !base.bonusReceived ? (today.bonusPoint ?? 0) : null;
  if (total <= 0 || (missions.length === 0 && bonusPoint === null)) return;

  if (delayMs) await sleep(delayMs);
  usePointGainStore.getState().enqueue({ id: nextGainId++, missions, bonusPoint, total });
}

/** 확인 작업을 한 줄로 세운다 (동시에 돌면 같은 포인트를 두 번 보여 줄 수 있어서) */
let chain: Promise<void> = Promise.resolve();

/**
 * 오늘 받은 포인트가 늘었으면 배너를 띄운다. 일일목표를 달성시키는 요청이 성공한 뒤 부른다.
 * 실패해도 조용히 넘어간다 (연출만 빠짐).
 */
export function checkPointGain(options: CheckOptions = {}): Promise<void> {
  chain = chain.then(() => run(options)).catch((error: unknown) => console.warn('[pointGain] check failed', error));
  return chain;
}

/**
 * held 가 true 인 동안 배너를 띄우지 않고 기다리게 한다.
 * Modal 위에는 배너가 보이지 않으므로, 결과 시트·전체 화면 연출이 떠 있는 화면에서 쓴다.
 */
export function usePointGainHold(held: boolean) {
  useEffect(() => {
    if (!held) return;
    const { hold, release } = usePointGainStore.getState();
    hold();
    return release;
  }, [held]);
}
