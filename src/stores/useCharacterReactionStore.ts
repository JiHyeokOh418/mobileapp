import { create } from 'zustand';
import { combine } from 'zustand/middleware';

/**
 * 캐릭터 반응 표정 (메모리 상태).
 * 마이룸에서 먹이기·씻기기·놀아주기가 성공하면 caredPending 을 켜고,
 * 홈 캐릭터가 다음에 화면에 보일 때 기뻐하는 표정을 한 번 보여 주고 끈다.
 */
const useCharacterReactionStore = create(
  combine(
    {
      /** 돌봄 뒤 아직 기뻐하는 표정을 보여 주지 않았으면 true */
      caredPending: false,
    },
    (set) => ({
      notifyCared: () => set({ caredPending: true }),
      consumeCared: () => set({ caredPending: false }),
    }),
  ),
);

export default useCharacterReactionStore;
