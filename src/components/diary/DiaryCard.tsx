import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import MoodBadge from "@/components/diary/MoodBadge";
import { inferMood } from "@/components/diary/inferMood";
import { justSwiped } from "@/components/diary/useSwipeNavigation";
import { formatDiaryDate } from "@/lib/date";
import { DiaryItemDTO } from "@/types/diary.type";

export default function DiaryCard({ diary, today }: { diary: DiaryItemDTO, today: string }) {
    // 직접 남긴 기분 기록이 있으면 그것을, 없으면 본문에서 추정한 기분을 보여준다 (일기 상세의 마음 날씨와 같은 순서)
    const mood = diary.mood ?? inferMood(diary.content)

    return (
        <Pressable
            className="gap-2 rounded-3xl border border-slate-200 bg-white p-5 active:bg-slate-50"
            // 좌우로 밀던 손가락은 누른 것으로 치지 않는다
            onPress={() => { if (!justSwiped()) router.push(`/diaries/${diary.diaryId}`) }}
        >
            <View className="min-h-6 flex-row items-center justify-between gap-2">
                <Text className="font-semibold">
                    {formatDiaryDate(diary.diaryDate, today)}
                    {diary.diaryDate === today && " · 오늘"}
                </Text>
                {mood && <MoodBadge mood={mood} />}
            </View>
            <View className="flex-row items-center gap-3">
                <Text numberOfLines={2} className="flex-1 text-sm text-slate-500">{diary.content}</Text>
                <Ionicons name="chevron-forward" size={20} color="#64748b" />
            </View>
        </Pressable>
    );
}
