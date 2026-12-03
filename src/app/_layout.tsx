import "@/global.css";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import { Slot } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// div == View
// Slot == Outlet
export default function TabLayout() {
    const [isReady, setIsReady] = useState(false)

    useEffect(() => {
        setIsReady(true)
    }, [])

    // 로딩화면
    if(!isReady) {
        return (
            <SafeAreaView className="flex-1 bg-white">
                <View className="flex-1 bg-white" />
            </SafeAreaView>
        )
    }

    return (
        <ReactQueryProvider>
            {/* 웹에서 창이 커져도 앱 화면 폭(최대 430px)을 유지하고 가운데에 둔다 */}
            <SafeAreaView className="flex-1 bg-slate-200">
                <View className="w-full max-w-[430px] flex-1 self-center bg-white">
                    <Slot />
                </View>
            </SafeAreaView>
        </ReactQueryProvider>
    );
}
