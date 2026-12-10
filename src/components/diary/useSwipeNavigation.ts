import { ReactNode, useCallback, useEffect, useLayoutEffect, useState } from "react";
import { Platform, useWindowDimensions } from "react-native";
import { usePanGesture } from "react-native-gesture-handler";
import { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Href, router, useFocusEffect, useGlobalSearchParams, useNavigation, usePathname } from "expo-router";

const MAX_WIDTH = 430        // diaries/_layout.tsx의 화면 최대 폭
const START_DISTANCE = 20    // 가로로 이만큼 움직이면 밀기 시작
const SWIPE_RATIO = 0.35     // 화면 폭의 이 비율보다 많이 밀면 넘긴다
const FLICK_SPEED = 500      // 짧아도 이 속도(pt/s)보다 빠르게 튕기면 넘긴다
const RESISTANCE = 0.25      // 갈 화면이 없으면 고무줄처럼 조금만 따라온다
const PARALLAX = 0.3         // 뒤에 깔리는 화면이 움직이는 비율 (iOS와 비슷하게)
const DURATION = 200

// 아이폰은 뒤로 밀기를 iOS가 직접 처리한다 (이전 화면이 아래에 보이면서 손가락을 따라온다)
const IS_IOS = Platform.OS === "ios"

// 뒤로 가서 떠난 화면: 돌아온 화면의 route key -> 떠난 화면 주소
const forwardHrefs = new Map<string, string>()

// 마지막으로 보고 있던 화면 (스택에서의 깊이와 주소)
let lastScreen: { index: number, href: string } | null = null

// 밀어서 넘어간 다음 화면이 들어올 방향 (1: 오른쪽에서, -1: 왼쪽에서, 0: 없음)
let enterFrom = 0

// 마지막으로 밀기를 한 시각. 웹은 밀기를 끝낼 때 카드 클릭도 같이 일어나서 걸러야 한다
let swipedAt = 0
const markSwipe = () => { swipedAt = Date.now() }
export const justSwiped = () => Date.now() - swipedAt < 300

// 화면 이동 대신 한 화면 안에서 넘길 때 (예: 달 바꾸기). 없는 방향은 비워 둔다
export interface SwipePages {
    key: string             // 지금 보는 페이지. 바뀌면 화면을 제자리에 둔다
    previous?: () => void   // 오른쪽으로 밀기
    next?: () => void       // 왼쪽으로 밀기
    previousView?: ReactNode // 밀 때 왼쪽에 함께 따라오는 화면
    nextView?: ReactNode     // 밀 때 오른쪽에 함께 따라오는 화면
}

// 좌우로 밀기: 화면이 손가락을 따라온다.
// 오른쪽으로 밀면 이전 화면, 왼쪽으로 밀면 방금 떠난 화면으로 다시 간다
// pages를 주면 화면 이동 대신 pages를 넘긴다 (아이폰처럼 옆 화면이 붙어서 따라온다)
export default function useSwipeNavigation(pages?: SwipePages) {

    const paged = !!pages
    const hasPreviousPage = !!pages?.previous
    const hasNextPage = !!pages?.next
    // 아이폰에서 화면을 이동할 때만 뒤로 밀기를 iOS에 맡긴다
    const nativeBack = IS_IOS && !paged

    const navigation = useNavigation()
    const pathname = usePathname()
    const { date } = useGlobalSearchParams<{ date?: string }>()
    const width = Math.min(useWindowDimensions().width, MAX_WIDTH)
    // 이 화면의 주소 (usePathname은 맨 위 화면을 따라 바뀌므로 처음 값을 고정한다)
    const [ownHref] = useState(() => date ? `${pathname}?date=${date}` : pathname)

    const translateX = useSharedValue(0)
    const canPrevious = useSharedValue(false)
    const canNext = useSharedValue(false)

    const currentKey = () => {
        const state = navigation.getState()
        return state?.routes[state.index ?? 0]?.key
    }

    useFocusEffect(useCallback(() => {
        const state = navigation.getState()
        const index = state?.index ?? 0
        const key = state?.routes[index]?.key
        // 더 깊은 화면에 있다가 왔으면 뒤로 온 것이다 (밀기, 버튼, iOS 제스처 모두)
        if (key && lastScreen && lastScreen.index > index) forwardHrefs.set(key, lastScreen.href)
        lastScreen = { index, href: ownHref }

        if (!paged) {
            canPrevious.set(router.canGoBack())
            canNext.set(!!key && forwardHrefs.has(key))
        }

        // 밀어서 들어온 화면은 옆에서 미끄러져 들어온다
        translateX.set(enterFrom > 0 ? width : enterFrom < 0 ? -width * PARALLAX : 0)
        if (enterFrom !== 0) translateX.set(withTiming(0, { duration: DURATION }))
        enterFrom = 0
    }, [navigation, paged, ownHref, width, canPrevious, canNext, translateX]))

    useEffect(() => {
        if (!paged) return
        canPrevious.set(hasPreviousPage)
        canNext.set(hasNextPage)
    }, [paged, hasPreviousPage, hasNextPage, canPrevious, canNext])

    // 옆 화면이 가운데까지 온 뒤에 내용을 바꾸므로, 바뀐 내용을 그리면서 바로 제자리에 둔다
    const pageKey = pages?.key
    useLayoutEffect(() => {
        if (pageKey !== undefined) translateX.set(0)
    }, [pageKey, translateX])

    const goPrevious = () => {
        if (pages) return pages.previous?.()
        enterFrom = -1
        router.back()
    }

    const goNext = () => {
        if (pages) return pages.next?.()
        const key = currentKey()
        const href = key ? forwardHrefs.get(key) : undefined
        if (!key || !href) return
        forwardHrefs.delete(key)
        canNext.set(false)
        if (IS_IOS) {
            // 새 화면이 위로 덮는 동안은 그대로 두고, 가려진 뒤에 제자리로 돌린다
            setTimeout(() => translateX.set(0), 500)
        } else {
            enterFrom = 1
        }
        router.push(href as Href)
    }

    const gesture = usePanGesture({
        // 가로로 밀 때만 시작하고, 세로로 먼저 움직이면 포기한다 (세로 스크롤은 그대로)
        // 아이폰에서 오른쪽으로 미는 동작은 iOS에 넘긴다
        activeOffsetX: [-START_DISTANCE, nativeBack ? 10000 : START_DISTANCE],
        failOffsetX: nativeBack ? [-10000, START_DISTANCE] : undefined,
        failOffsetY: [-15, 15],
        onActivate: () => {
            scheduleOnRN(markSwipe)
        },
        onUpdate: ({ translationX }) => {
            const x = nativeBack ? Math.min(translationX, 0) : translationX
            const allowed = x > 0 ? canPrevious.get() : canNext.get()
            translateX.set(allowed ? x : x * RESISTANCE)
        },
        onDeactivate: ({ translationX, velocityX, canceled }) => {
            scheduleOnRN(markSwipe)
            const passed = Math.abs(translationX) > width * SWIPE_RATIO
                || (Math.abs(velocityX) > FLICK_SPEED && velocityX * translationX > 0)

            if (!canceled && passed && translationX > 0 && !nativeBack && canPrevious.get()) {
                translateX.set(withTiming(width, { duration: DURATION }, (finished) => {
                    if (finished) scheduleOnRN(goPrevious)
                }))
            } else if (!canceled && passed && translationX < 0 && canNext.get()) {
                if (nativeBack) {
                    translateX.set(withTiming(-width * PARALLAX, { duration: DURATION }))
                    scheduleOnRN(goNext)
                } else {
                    translateX.set(withTiming(-width, { duration: DURATION }, (finished) => {
                        if (finished) scheduleOnRN(goNext)
                    }))
                }
            } else {
                // 덜 밀었으면 제자리로
                translateX.set(withSpring(0, { overshootClamping: true }))
            }
        },
    })

    const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.get() }] }))

    return { gesture, animatedStyle }
}
