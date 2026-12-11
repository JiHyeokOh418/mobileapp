import { ReactNode } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";

import BackButton from "@/components/layout/BackButton";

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
        // 뒤로가기 자리를 다른 화면과 같게 (상태바 아래 14, 왼쪽 16): 화면 안쪽 여백 20 에서 위 8·왼쪽 4 를 당긴 높이 48 줄
        <View className="-mx-1 -mt-2 h-12 flex-row items-center gap-3">
            <BackButton onPress={goBack} />
            <Text accessibilityRole="header" className="flex-1 text-2xl font-bold">{title}</Text>
            {action}
        </View>
    );
}
