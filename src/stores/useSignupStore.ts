import { create } from "zustand"
import { combine } from "zustand/middleware"

/**
 * 회원가입 단계(계정 → 마음이 이름 → ...) 사이에서 입력값을 넘겨주는 임시 저장소.
 * 비밀번호가 들어가므로 persist(AsyncStorage) 하지 않고, 가입이 끝나면 reset 한다.
 */
const useSignupStore = create(
    combine(
        {
            name: "",
            email: "",
            password: "",
            petName: ""
        },
        (set) => ({
            setAccount: (account: { name: string; email: string; password: string }) => set(account),
            setPetName: (petName: string) => set({petName}),
            reset: () => set({name: "", email: "", password: "", petName: ""})
        })
    )
)

export default useSignupStore;
