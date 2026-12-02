import "@/global.css";

import {
    NotoSansKR_400Regular,
    NotoSansKR_500Medium,
    NotoSansKR_700Bold,
    useFonts,
} from "@expo-google-fonts/noto-sans-kr";
import AppSplash, { type BootTask } from "@/components/splash/AppSplash";
import { tokenStorage } from "@/lib/tokenStorage";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import useAuthStore from "@/stores/useAuthStore";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";

// 폰트 로딩이 끝날 때까지 네이티브 스플래시 유지 → 이후 AppSplash(애니메이션)로 이어진다
SplashScreen.preventAutoHideAsync();

/**
 * 저장된 로그인 토큰 확인 → useAuthStore (index.tsx 가 이 결과로 /home, /login 분기)
 * - 토큰이 만료됐는지는 여기서 보지 않는다. 첫 API 호출이 401 이면 client.ts 가 재발급하거나 로그인으로 보낸다.
 * - SecureStore 를 읽지 못해도 확인은 끝난 것으로 처리한다 (로그인 화면으로)
 */
const checkSavedLogin: BootTask = async () => {
    let accessToken: string | null = null;
    try {
        accessToken = await tokenStorage.getAccessToken();
    } finally {
        useAuthStore.getState().setLoggedIn(Boolean(accessToken));
    }
};

/**
 * 스플래시 동안 실행할 초기화 작업 (진행 바가 이 작업 수에 맞춰 차오른다).
 * TODO: 사용자 정보 prefetch 등이 준비되면 여기에 추가
 */
const BOOT_TASKS: readonly BootTask[] = [checkSavedLogin];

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
