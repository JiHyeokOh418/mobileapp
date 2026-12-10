import { create } from 'zustand';
import { combine } from 'zustand/middleware';

/**
 * 탭바 숨김 화면(마이룸)에서 탭바를 잠깐 꺼내 보이는 상태 (메모리 상태).
 * 화면의 손잡이를 누르면 reveal, 시간이 지나거나 탭을 옮기면 BottomTabBar 가 conceal 한다.
 */
const useTabBarStore = create(
  combine(
    {
      /** 숨김 화면에서 탭바를 꺼내 보이는 중이면 true */
      revealed: false,
    },
    (set) => ({
      reveal: () => set({ revealed: true }),
      conceal: () => set({ revealed: false }),
    }),
  ),
);

export default useTabBarStore;
