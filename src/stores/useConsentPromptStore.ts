import { create } from 'zustand';
import { combine } from 'zustand/middleware';

import type { ConsentStatus } from '@/apis/auth.api';

/**
 * 기능별 선택 동의 팝업 (메모리 상태).
 * 기능 API 가 403 CONSENT_REQUIRED 를 주면 client.ts 가 아직 동의하지 않은 항목을 넣고,
 * 루트 레이아웃의 ConsentPromptSheet 가 items 가 있는 동안 팝업을 띄운다.
 */
const useConsentPromptStore = create(
  combine(
    {
      /** 동의를 받을 항목 (비어 있으면 팝업 닫힘) */
      items: [] as ConsentStatus[]
    },
    (set) => ({
      open: (items: ConsentStatus[]) => set({items}),
      close: () => set({items: []})
    })
  ),
);

export default useConsentPromptStore;
