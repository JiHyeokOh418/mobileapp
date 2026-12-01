import { create } from "zustand"
import { combine } from "zustand/middleware"

import type { SocialProvider } from "@/components/auth/SocialLoginButtons"

/**
 * 회원가입 단계(소셜 가입 → 동의 → 마음이 이름) 사이에서 입력값을 넘겨주는 임시 저장소.
 * 가입 중간 상태라 persist(AsyncStorage) 하지 않고, 가입이 끝나면 reset 한다.
 */
const useSignupStore = create(
    combine(
        {
            provider: null as SocialProvider | null,
            /** 동의한 항목 id (mocks/auth.ts 의 signupTerms) */
            agreedTermIds: [] as string[],
            petName: ""
        },
        (set) => ({
            setProvider: (provider: SocialProvider) => set({provider}),
            setAgreedTermIds: (agreedTermIds: string[]) => set({agreedTermIds}),
            setPetName: (petName: string) => set({petName}),
            reset: () => set({provider: null, agreedTermIds: [], petName: ""})
        })
    )
)

export default useSignupStore;
