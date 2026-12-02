import { create } from "zustand"
import { combine } from "zustand/middleware"

/**
 * 로그인 여부 (메모리 상태).
 * 토큰 자체는 src/lib/tokenStorage.ts(SecureStore)에 있으므로 persist(AsyncStorage) 하지 않는다.
 * 앱 시작 시 스플래시 작업(_layout.tsx 의 BOOT_TASKS)이 저장된 토큰을 확인해 채운다.
 */
const useAuthStore = create(
    combine(
        {
            isLoggedIn: false,
            /** 저장된 토큰 확인이 끝났는지 (끝나기 전에는 로그인/홈 분기를 하지 않는다) */
            isAuthChecked: false
        },
        (set) => ({
            setLoggedIn: (isLoggedIn: boolean) => set({isLoggedIn, isAuthChecked: true}),
            /** 로그아웃·재발급 실패: 로그인 안 된 상태 (확인은 끝난 상태로 둔다) */
            reset: () => set({isLoggedIn: false, isAuthChecked: true})
        })
    )
)

export default useAuthStore;
