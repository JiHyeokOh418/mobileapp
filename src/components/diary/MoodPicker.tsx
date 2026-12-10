import { Pressable, Text, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createMoodRecordApi, getMoodRecordApi, updateMoodRecordApi } from "@/apis/mood.api";
import ApiErrorMessage from "@/components/common/ApiErrorMessage";
import { checkPointGain } from "@/lib/pointGain";
import { inferMood } from "@/components/diary/inferMood";
import { daysBetween, todayKst } from "@/lib/date";
import { MOOD_TAGS, MoodRecordSaveDTO, MoodTag } from "@/types/mood.type";

// 마음 날씨 1~5
const WEATHERS = [
    { score: 1, icon: "🌧️", label: "비" },
    { score: 2, icon: "☁️", label: "흐림" },
    { score: 3, icon: "⛅", label: "구름 조금" },
    { score: 4, icon: "🌤️", label: "맑음" },
    { score: 5, icon: "☀️", label: "화창" },
]

// 백엔드 규칙: 새 기록은 오늘부터 7일 전까지 (이미 있는 기록은 언제든 수정)
const PAST_DAYS_LIMIT = 7

// 그날 기분 남기기 (누르면 바로 저장)
// content(일기 본문)를 주면, 기록이 없을 때 본문에서 추정한 기분을 선택된 상태로 보여준다 (누르기 전에는 저장하지 않는다)
export default function MoodPicker({ date, title = "그날의 마음", content }: { date: string, title?: string, content?: string }) {

    const queryClient = useQueryClient()
    const queryKey = ["mood", date]

    const { data, error } = useQuery({
        queryKey,
        queryFn: () => getMoodRecordApi(date),
        retry: false
    })
    const record = data?.record ?? null

    const save = useMutation({
        mutationFn: (dto: MoodRecordSaveDTO) =>
            record ? updateMoodRecordApi(record.emotionId, dto) : createMoodRecordApi(date, dto),
        // 오늘 기록이면 일일목표 달성 → 포인트 획득 배너
        onSuccess: () => void checkPointGain(),
        // 실패해도(다른 곳에서 먼저 기록한 409 등) 최신 상태를 다시 읽는다
        onSettled: () => Promise.all([
            queryClient.invalidateQueries({ queryKey }),
            queryClient.invalidateQueries({ queryKey: ["diaries"] })
        ])
    })

    if (error) return <ApiErrorMessage error={error} />
    if (!data) return null
    if (!record && daysBetween(date, todayKst()) > PAST_DAYS_LIMIT) return null

    const inferred = !record && content ? inferMood(content) : null
    // 화면에 선택된 것으로 보여줄 값: 저장한 기록이 먼저, 없으면 추정한 기분
    const shown = record ?? (inferred && { moodScore: inferred.score, moodTag: inferred.tag as MoodTag })

    return (
        <View className="gap-3 rounded-3xl border border-slate-200 bg-white p-5">
            <Text className="font-bold">{title}</Text>

            <View className="flex-row gap-1">
                {WEATHERS.map(({ score, icon, label }) => {
                    const selected = shown?.moodScore === score
                    return (
                        <Pressable
                            key={score}
                            accessibilityState={{ selected }}
                            disabled={save.isPending}
                            // 추정 키워드는 추정한 날씨를 그대로 누를 때만 함께 저장한다
                            onPress={() => save.mutate({
                                moodScore: score,
                                moodTag: record ? record.moodTag : score === inferred?.score ? inferred.tag as MoodTag : null
                            })}
                            className={`flex-1 items-center gap-1 rounded-xl border py-2 ${selected ? "border-[#2f66e8] bg-blue-50" : "border-slate-200"} ${save.isPending ? "opacity-50" : ""}`}
                        >
                            <Text className="text-2xl">{icon}</Text>
                            <Text className={selected ? "text-xs font-semibold text-[#2f66e8]" : "text-xs"}>{label}</Text>
                        </Pressable>
                    );
                })}
            </View>

            {shown ? (
                <View className="flex-row flex-wrap gap-2">
                    {MOOD_TAGS.map((tag) => {
                        const selected = shown.moodTag === tag
                        return (
                            <Pressable
                                key={tag}
                                accessibilityState={{ selected }}
                                disabled={save.isPending}
                                // 저장한 키워드를 다시 누르면 해제 (추정해서 보여준 키워드는 누르면 저장)
                                onPress={() => save.mutate({
                                    moodScore: shown.moodScore,
                                    moodTag: selected && record ? null : tag
                                })}
                                className={`rounded-full border px-3 py-1 ${selected ? "border-[#2f66e8] bg-[#2f66e8]" : "border-slate-200"} ${save.isPending ? "opacity-50" : ""}`}
                            >
                                <Text className={selected ? "text-sm text-white" : "text-sm"}>{tag}</Text>
                            </Pressable>
                        );
                    })}
                </View>
            ) : (
                <Text className="text-sm text-slate-500">마음 날씨를 고르면 키워드도 남길 수 있어요.</Text>
            )}

            {inferred && (
                <Text className="text-sm text-slate-500">일기 내용으로 추정한 마음이에요. 누르면 저장돼요.</Text>
            )}

            {save.error && <ApiErrorMessage error={save.error} />}
        </View>
    );
}
