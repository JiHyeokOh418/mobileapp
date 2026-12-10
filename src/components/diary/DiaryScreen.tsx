import { ReactNode, useLayoutEffect, useRef } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View, type ScrollViewInstance } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import useSwipeNavigation, { SwipePages } from "@/components/diary/useSwipeNavigation";

// 밀 때 옆에서 따라오는 화면 (보기만 하고 누를 수 없다)
function SidePage({ side, children }: { side: "left" | "right", children: ReactNode }) {
    return (
        <View
            aria-hidden
            pointerEvents="none"
            style={{ position: "absolute", top: 0, bottom: 0, width: "100%", left: side === "left" ? "-100%" : "100%" }}
        >
            <ScrollView className="flex-1" contentContainerClassName="gap-4 p-5" scrollEnabled={false}>
                {children}
            </ScrollView>
        </View>
    );
}

// 마음 일기 화면 공통 틀 (배경색, 여백, 스크롤, 키보드가 올라와도 입력창이 가려지지 않게)
// footer는 스크롤되지 않고 화면 아래에 고정된다 (하단 탭 바)
// scrollResetKey가 바뀌면 맨 위로 올라간다 (페이지나 달을 넘길 때)
export default function DiaryScreen({ children, footer, scrollResetKey, swipePages }: {
    children: ReactNode,
    footer?: ReactNode,
    scrollResetKey?: string | number,
    swipePages?: SwipePages // 주면 좌우 밀기가 화면 이동 대신 이것을 넘긴다
}) {
    const { gesture, animatedStyle } = useSwipeNavigation(swipePages)

    const scrollRef = useRef<ScrollViewInstance>(null)
    useLayoutEffect(() => {
        scrollRef.current?.scrollTo({ y: 0, animated: false })
    }, [scrollResetKey])

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            className="flex-1 overflow-hidden bg-slate-200"
        >
            {/* 좌우로 밀면 화면이 손가락을 따라오며 이전·다음 화면으로 간다 (하단 탭 바는 고정) */}
            {/* touchAction="pan-y": 폰 브라우저에서 세로 스크롤은 브라우저가, 가로 밀기는 앱이 받는다 */}
            <GestureDetector gesture={gesture} touchAction="pan-y">
                <Animated.View style={[{ flex: 1, backgroundColor: "#f6f7fb" }, animatedStyle]} collapsable={false}>
                    <ScrollView
                        ref={scrollRef}
                        className="flex-1"
                        contentContainerClassName="gap-4 p-5"
                        keyboardShouldPersistTaps="handled"
                    >
                        {children}
                    </ScrollView>
                    {swipePages?.previousView && <SidePage side="left">{swipePages.previousView}</SidePage>}
                    {swipePages?.nextView && <SidePage side="right">{swipePages.nextView}</SidePage>}
                </Animated.View>
            </GestureDetector>
            {footer}
        </KeyboardAvoidingView>
    );
}
