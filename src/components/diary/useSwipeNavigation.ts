import { PanResponder } from "react-native";
import { Href, router, useGlobalSearchParams, useNavigation, usePathname } from "expo-router";

const SWIPE_DISTANCE = 60 // 이만큼 밀면 화면을 넘긴다

// 뒤로 밀어서 떠난 화면: 돌아온 화면의 route key -> 떠난 화면 주소
const forwardHrefs = new Map<string, string>()

// 좌우로 밀기: 오른쪽으로 밀면 이전 화면, 왼쪽으로 밀면 방금 떠난 화면으로 다시 간다
export default function useSwipeNavigation() {

    const navigation = useNavigation()
    const pathname = usePathname()
    const { date } = useGlobalSearchParams<{ date?: string }>()

    const goPrevious = () => {
        if (!router.canGoBack()) return
        const state = navigation.getState()
        const previous = state?.routes[(state.index ?? 0) - 1]
        if (previous?.key) forwardHrefs.set(previous.key, date ? `${pathname}?date=${date}` : pathname)
        router.back()
    }

    const goNext = () => {
        const state = navigation.getState()
        const key = state?.routes[state.index ?? 0]?.key
        const href = key ? forwardHrefs.get(key) : undefined
        if (!key || !href) return
        forwardHrefs.delete(key)
        router.push(href as Href)
    }

    return PanResponder.create({
        // 가로로 뚜렷하게 밀 때만 가져온다 (세로 스크롤과 버튼 누르기는 그대로)
        onMoveShouldSetPanResponderCapture: (_, { dx, dy }) => Math.abs(dx) > 20 && Math.abs(dx) > Math.abs(dy) * 2,
        onPanResponderTerminationRequest: () => false,
        onPanResponderRelease: (_, { dx }) => {
            if (dx > SWIPE_DISTANCE) goPrevious()
            else if (dx < -SWIPE_DISTANCE) goNext()
        },
    }).panHandlers
}
