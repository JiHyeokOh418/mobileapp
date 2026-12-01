import "@/global.css";

import {
    NotoSansKR_400Regular,
    NotoSansKR_500Medium,
    NotoSansKR_700Bold,
    useFonts,
} from "@expo-google-fonts/noto-sans-kr";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import { Slot } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

// 폰트 로딩이 끝날 때까지 스플래시 유지
SplashScreen.preventAutoHideAsync();

// Slot == Outlet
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
            <Slot />
        </ReactQueryProvider>
    );
}
