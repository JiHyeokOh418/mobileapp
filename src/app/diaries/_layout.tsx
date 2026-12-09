import { Stack } from "expo-router";
import { Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

// 마음 일기 화면들의 이동 틀 (헤더는 화면마다 DiaryHeader를 쓴다)
// 상태바를 피하고, 웹에서 창이 커져도 앱 화면 폭(최대 430px)을 유지하고 가운데에 둔다
export default function DiaryLayout() {
    return (
        <SafeAreaView className="flex-1 bg-slate-200">
            <View className="w-full max-w-[430px] flex-1 self-center bg-white">
                {/* 좌우 밀기(GestureDetector)는 이 틀 안에서만 동작한다 */}
                <GestureHandlerRootView style={{ flex: 1 }}>
                    <Stack
                        screenOptions={{
                            headerShown: false,
                            // 아이폰: 화면 어디서든 오른쪽으로 밀면 뒤로 간다
                            fullScreenGestureEnabled: true,
                            // 안드로이드: 밀기 애니메이션(useSwipeNavigation)과 겹치지 않게 끈다
                            animation: Platform.OS === "android" ? "none" : "default",
                        }}
                    >
                        {/* 전체 일기는 좌우 밀기로 달을 바꾸므로 iOS 뒤로 밀기를 끈다 (‹ 버튼으로 뒤로) */}
                        <Stack.Screen name="all" options={{ gestureEnabled: false }} />
                    </Stack>
                </GestureHandlerRootView>
            </View>
        </SafeAreaView>
    );
}
