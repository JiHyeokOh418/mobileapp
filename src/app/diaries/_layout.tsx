import { Stack } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// 마음 일기 화면들의 이동 틀 (헤더는 화면마다 DiaryHeader를 쓴다)
// 상태바를 피하고, 웹에서 창이 커져도 앱 화면 폭(최대 430px)을 유지하고 가운데에 둔다
export default function DiaryLayout() {
    return (
        <SafeAreaView className="flex-1 bg-slate-200">
            <View className="w-full max-w-[430px] flex-1 self-center bg-white">
                <Stack screenOptions={{ headerShown: false }} />
            </View>
        </SafeAreaView>
    );
}
