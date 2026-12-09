import { ReactNode } from "react";
import { KeyboardAvoidingView, NativeScrollEvent, NativeSyntheticEvent, Platform, ScrollView } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import useSwipeNavigation, { SwipePages } from "@/components/diary/useSwipeNavigation";

const END_DISTANCE = 200 // 바닥에서 이만큼 남으면 다음 내용을 불러온다

// 마음 일기 화면 공통 틀 (배경색, 여백, 스크롤, 키보드가 올라와도 입력창이 가려지지 않게)
// footer는 스크롤되지 않고 화면 아래에 고정된다 (하단 탭 바)
// onEndReached는 스크롤이 바닥 근처에 닿으면 불린다 (이어서 불러오기)
export default function DiaryScreen({ children, footer, onEndReached, swipePages }: {
    children: ReactNode,
    footer?: ReactNode,
    onEndReached?: () => void,
    swipePages?: SwipePages // 주면 좌우 밀기가 화면 이동 대신 이것을 넘긴다
}) {
    const { gesture, animatedStyle } = useSwipeNavigation(swipePages)

    const handleScroll = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
        const { contentOffset, contentSize, layoutMeasurement } = nativeEvent
        if (contentSize.height - contentOffset.y - layoutMeasurement.height < END_DISTANCE) onEndReached?.()
    }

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
                        className="flex-1"
                        contentContainerClassName="gap-4 p-5"
                        keyboardShouldPersistTaps="handled"
                        onScroll={onEndReached ? handleScroll : undefined}
                        scrollEventThrottle={100}
                    >
                        {children}
                    </ScrollView>
                </Animated.View>
            </GestureDetector>
            {footer}
        </KeyboardAvoidingView>
    );
}
