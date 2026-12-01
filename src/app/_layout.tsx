import "@/global.css";

import {
    NotoSansKR_400Regular,
    NotoSansKR_500Medium,
    NotoSansKR_700Bold,
    useFonts,
} from "@expo-google-fonts/noto-sans-kr";
import AppSplash, { type BootTask } from "@/components/splash/AppSplash";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";

// 폰트 로딩이 끝날 때까지 네이티브 스플래시 유지 → 이후 AppSplash(애니메이션)로 이어진다
SplashScreen.preventAutoHideAsync();

/**
 * 스플래시 동안 실행할 초기화 작업 (진행 바가 이 작업 수에 맞춰 차오른다).
 * TODO: 토큰 확인(SecureStore), 사용자 정보 prefetch 등이 준비되면 여기에 추가
 */
const BOOT_TASKS: readonly BootTask[] = [];

// Slot == Outlet
// 상태바 인셋은 각 화면의 ScreenContainer 에서 처리하므로 여기서는 SafeAreaView 로 감싸지 않는다.
export default function RootLayout() {
    const [fontsLoaded, fontError] = useFonts({
        NotoSansKR_400Regular,
        NotoSansKR_500Medium,
        NotoSansKR_700Bold,
    });
    const [isSplashDone, setIsSplashDone] = useState(false);

    const isReady = fontsLoaded || fontError !== null;

    useEffect(() => {
        if (isReady) {
            SplashScreen.hideAsync();
        }
    }, [isReady]);

    const finishSplash = useCallback(() => setIsSplashDone(true), []);

    if (!isReady) {
        return null;
    }

    return (
        <ReactQueryProvider>
            <StatusBar style="dark" />
            {/* 화면은 스플래시 뒤에서 미리 그려 두고, 스플래시가 페이드 아웃되면 드러난다 */}
            {/* Slot 은 포커스된 화면만 그려서, 스택 화면으로 갔다 돌아오면 탭 상태가 초기화된다 → Stack 으로 탭을 아래에 유지 */}
            <Stack screenOptions={{ headerShown: false }}>
                {/* 하위 Stack 헤더의 뒤로 버튼 라벨(iOS)에 그룹명 '(tabs)' 가 보이지 않게 */}
                <Stack.Screen name="(tabs)" options={{ title: "뒤로" }} />
            </Stack>
            {!isSplashDone && <AppSplash tasks={BOOT_TASKS} onFinish={finishSplash} />}
        </ReactQueryProvider>
    );
}
