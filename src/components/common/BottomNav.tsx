import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

export type NavKey = "home" | "chat" | "record" | "myroom"

const TABS: { key: NavKey, label: string, icon: keyof typeof Ionicons.glyphMap, activeIcon: keyof typeof Ionicons.glyphMap, href: string }[] = [
    { key: "home", label: "홈", icon: "home-outline", activeIcon: "home", href: "/" },
    { key: "chat", label: "대화", icon: "chatbubble-outline", activeIcon: "chatbubble", href: "/chat" },
    { key: "record", label: "기록", icon: "calendar-outline", activeIcon: "calendar", href: "/diaries" },
    { key: "myroom", label: "마이룸", icon: "person-outline", activeIcon: "person", href: "/myroom" },
]

// 하단 탭 바 (현재 탭은 파란색). 누르면 그 탭 화면으로 바꾼다.
export default function BottomNav({ active }: { active: NavKey }) {
    return (
        <View className="flex-row border-t border-slate-200 bg-white px-2 pb-2 pt-3">
            {TABS.map((tab) => {
                const isActive = tab.key === active
                const color = isActive ? "#2f66e8" : "#64748b"
                return (
                    <Pressable
                        key={tab.key}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: isActive }}
                        onPress={() => !isActive && router.replace(tab.href as never)}
                        className="flex-1 items-center gap-1"
                    >
                        <Ionicons name={isActive ? tab.activeIcon : tab.icon} size={24} color={color} />
                        <Text style={{ color }} className={`text-xs ${isActive ? "font-bold" : ""}`}>{tab.label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}
