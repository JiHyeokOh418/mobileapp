import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import BottomNav from "@/components/common/BottomNav";

export default function HomeScreen() {

    return (
        <View className="flex-1">
            <ScrollView className="flex-1" contentContainerClassName="gap-4 p-5">
                <Text>Hello, World!😎</Text>
                {/* 임시 진입점: 홈 화면이 만들어지면 그쪽 메뉴로 옮긴다 */}
                <Pressable
                    accessibilityRole="button"
                    className="h-12 items-center justify-center rounded-2xl bg-[#2f66e8]"
                    onPress={() => router.push("/diaries")}
                >
                    <Text className="font-bold text-white">마음 일기</Text>
                </Pressable>
            </ScrollView>
            <BottomNav active="home" />
        </View>
    )
}
