import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";

// 마음 일기 화면 공통 틀 (배경색, 여백, 스크롤, 키보드가 올라와도 입력창이 가려지지 않게)
// footer는 스크롤되지 않고 화면 아래에 고정된다 (하단 탭 바)
export default function DiaryScreen({ children, footer }: { children: ReactNode, footer?: ReactNode }) {
    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            className="flex-1 bg-[#f6f7fb]"
        >
            <ScrollView
                className="flex-1"
                contentContainerClassName="gap-4 p-5"
                keyboardShouldPersistTaps="handled"
            >
                {children}
            </ScrollView>
            {footer}
        </KeyboardAvoidingView>
    );
}
