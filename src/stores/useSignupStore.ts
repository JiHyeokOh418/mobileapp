import { create } from "zustand"
import { combine } from "zustand/middleware"

/**
 * 회원가입 단계(약관 동의 → 마음이 이름) 사이에서 입력값을 넘겨주는 임시 저장소.
 * 동의는 서버(POST /consents/me)에 저장하므로 여기엔 두지 않는다.
 * 가입 중간 상태라 persist(AsyncStorage) 하지 않고, 가입이 끝나면 reset 한다.
 */
const useSignupStore = create(
    combine(
        {
            petName: ""
        },
        (set) => ({
            setPetName: (petName: string) => set({petName}),
            reset: () => set({petName: ""})
        })
    )
)

export default useSignupStore;
