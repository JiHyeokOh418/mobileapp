import { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

interface DiaryHeaderProps {
    title: string
    backHref: string // 돌아갈 이전 화면이 없을 때만 이동하는 곳
    action?: ReactNode // 오른쪽 버튼
}

export const ROUND_BUTTON_CLASS = "size-11 items-center justify-center rounded-full border border-slate-200 bg-white"

export default function DiaryHeader({ title, backHref, action }: DiaryHeaderProps) {

    const goBack = () => {
        if (router.canGoBack()) router.back()
        else router.replace(backHref as never)
    }

    return (
        <View className="flex-row items-center gap-3">
            <Pressable accessibilityLabel="뒤로 가기" className={ROUND_BUTTON_CLASS} onPress={goBack}>
                <Ionicons name="chevron-back" size={20} color="#2f66e8" />
            </Pressable>
            <Text accessibilityRole="header" className="flex-1 text-2xl font-bold">{title}</Text>
            {action}
        </View>
    );
}
