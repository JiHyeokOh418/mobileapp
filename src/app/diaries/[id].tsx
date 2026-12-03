import { Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getDiaryApi } from "@/apis/diary.api";
import ApiErrorMessage from "@/components/common/ApiErrorMessage";
import Loading from "@/components/common/Loading";
import DiaryHeader from "@/components/diary/DiaryHeader";
import DiaryScreen from "@/components/diary/DiaryScreen";
import MoodPicker from "@/components/diary/MoodPicker";
import { formatDiaryDate, todayKst } from "@/lib/date";
import { DiaryStampDTO } from "@/types/diary.type";

// 일기 상세 (일기 분석에 쓰는 기록이라 작성한 뒤에는 고치거나 지울 수 없다)
export default function DiaryDetailScreen() {

    const { id } = useLocalSearchParams<{ id: string }>()
    const queryClient = useQueryClient()

    const { data: diary, error, isPending } = useQuery({
        queryKey: ["diaries", "detail", id],
        queryFn: () => getDiaryApi(id),
        retry: false
    })

    // 방금 쓴 일기라면 받은 도장
    const stamp = queryClient.getQueryData<DiaryStampDTO>(["stamp", id])

    if (isPending) {
        return (
            <DiaryScreen>
                <DiaryHeader title="마음 일기" backHref="/diaries" />
                <Loading />
            </DiaryScreen>
        );
    }

    if (!diary) {
        return (
            <DiaryScreen>
                <DiaryHeader title="마음 일기" backHref="/diaries" />
                {error && <ApiErrorMessage error={error} />}
            </DiaryScreen>
        );
    }

    return (
        <DiaryScreen>
            <DiaryHeader title={formatDiaryDate(diary.diaryDate, todayKst())} backHref="/diaries" />

            {stamp && (
                <Text accessibilityRole="alert" className="rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
                    도장을 받았어요! 그 주 {stamp.weekStampCount}개 · 모두 {stamp.totalStampCount}개
                </Text>
            )}

            <View className="min-h-40 rounded-3xl border border-slate-200 bg-white p-5">
                <Text className="text-base">{diary.content}</Text>
            </View>

            <MoodPicker key={diary.diaryDate} date={diary.diaryDate} />

            {/* 이미 저장한 일기라서 누를 수 없는 회색 버튼으로 보여준다 */}
            <View className="h-12 items-center justify-center rounded-2xl bg-slate-300">
                <Text className="text-base font-bold text-slate-600">작성 완료</Text>
            </View>
        </DiaryScreen>
    );
}
