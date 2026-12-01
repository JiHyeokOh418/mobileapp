import "@/global.css";

import {
    NotoSansKR_400Regular,
    NotoSansKR_500Medium,
    NotoSansKR_700Bold,
    useFonts,
} from "@expo-google-fonts/noto-sans-kr";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

// 폰트 로딩이 끝날 때까지 스플래시 유지
SplashScreen.preventAutoHideAsync();

// 루트는 Stack(헤더 없음): 탭 밖 화면((stack)/*)으로 이동해도 아래의 (tabs) 가 언마운트되지 않아
// router.back() 시 탭 안 위치(예: 마이페이지 > 내 정보)가 그대로 유지된다.
// (Slot 이면 (tabs) 상태가 지워져 첫 탭으로 돌아감)
// 상태바 인셋은 각 화면의 ScreenContainer 에서 처리하므로 여기서는 SafeAreaView 로 감싸지 않는다.
export default function RootLayout() {
    const [fontsLoaded, fontError] = useFonts({
        NotoSansKR_400Regular,
        NotoSansKR_500Medium,
        NotoSansKR_700Bold,
    });

    const isReady = fontsLoaded || fontError !== null;

    useEffect(() => {
        if (isReady) {
            SplashScreen.hideAsync();
        }
    }, [isReady]);

    if (!isReady) {
        return null;
    }

    return (
        <ReactQueryProvider>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false }}>
                {/* 하위 Stack 헤더의 뒤로 버튼 라벨(iOS)에 그룹명 '(tabs)' 가 보이지 않게 */}
                <Stack.Screen name="(tabs)" options={{ title: "뒤로" }} />
            </Stack>
        </ReactQueryProvider>
    );
}
