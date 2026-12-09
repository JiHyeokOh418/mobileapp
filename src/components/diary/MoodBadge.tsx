import { Text, View } from "react-native";
import { MoodDTO, MoodLevel } from "@/types/mood.type";

const styles: Record<MoodLevel, { label: string, box: string, text: string }> = {
    good: { label: "좋음", box: "bg-emerald-50", text: "text-emerald-700" },
    neutral: { label: "보통", box: "bg-amber-50", text: "text-amber-800" },
    bad: { label: "힘듦", box: "bg-slate-100", text: "text-slate-600" },
}

// 그날 기분 배지: 고른 키워드가 있으면 키워드, 없으면 단계 이름
export default function MoodBadge({ mood }: { mood: MoodDTO }) {
    const { label, box, text } = styles[mood.level]
    return (
        <View className={`rounded-lg px-3 py-1 ${box}`}>
            <Text className={`text-xs font-semibold ${text}`}>{mood.tag ?? label}</Text>
        </View>
    );
}
