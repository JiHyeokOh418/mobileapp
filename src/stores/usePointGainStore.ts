import { create } from 'zustand';
import { combine } from 'zustand/middleware';

/** 배너 1개에 보여 줄 포인트 획득 내용 */
export interface PointGain {
  id: number;
  /** 이번에 새로 달성한 일일목표 (이름·포인트) */
  missions: { name: string; point: number }[];
  /** 이번에 모두 완료 보너스를 받았으면 그 포인트, 아니면 null */
  bonusPoint: number | null;
  /** 이번에 받은 포인트 합계 (미션 + 보너스) */
  total: number;
}

/**
 * 포인트 획득 배너 대기열 (메모리 상태).
 * src/lib/pointGain.ts 가 넣고, 루트 레이아웃의 PointGainBanner 가 앞에서부터 하나씩 보여 준다.
 * holdCount 가 0 보다 크면 배너를 띄우지 않고 기다린다 (마이룸 결과 시트·성장 연출처럼 Modal 이 떠 있는 동안)
 */
const usePointGainStore = create(
  combine(
    {
      queue: [] as PointGain[],
      holdCount: 0,
    },
    (set) => ({
      enqueue: (gain: PointGain) => set((s) => ({ queue: [...s.queue, gain] })),
      /** 맨 앞 배너를 다 보여 줬을 때 */
      shift: () => set((s) => ({ queue: s.queue.slice(1) })),
      hold: () => set((s) => ({ holdCount: s.holdCount + 1 })),
      release: () => set((s) => ({ holdCount: Math.max(0, s.holdCount - 1) })),
    }),
  ),
);

export default usePointGainStore;
