import { ReactNode, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createDiaryApi, getDiariesApi } from "@/apis/diary.api";
import ApiErrorMessage from "@/components/common/ApiErrorMessage";
import { checkPointGain } from "@/lib/pointGain";
import { ApiError } from "@/lib/api";

const MAX_LENGTH = 5000

// 일기 작성 (저장한 일기는 상세 화면에서 고친다)
export default function DiaryWrite({ date, children }: { date: string, children?: ReactNode }) {

    const queryClient = useQueryClient()
    const [content, setContent] = useState("")
    const [formError, setFormError] = useState<string | null>(null)
    const [existingId, setExistingId] = useState<number | null>(null)

    const { mutate, error, isPending } = useMutation({
        mutationFn: createDiaryApi,
        onMutate: () => setExistingId(null),
        onSuccess: (diary) => {
            queryClient.invalidateQueries({ queryKey: ["diaries"] })
            // 상세 화면의 "도장을 받았어요" 안내에 사용
            queryClient.setQueryData(["stamp", String(diary.diaryId)], diary.stamp)
            // 오늘 일기면 일일목표 달성 → 포인트 획득 배너
            void checkPointGain()
            router.replace(`/diaries/${diary.diaryId}`)
        },
        // 하루 1개: 이미 쓴 날짜(409)면 그 일기를 찾아 이동할 수 있게 한다
        onError: async (e, { diaryDate }) => {
            if (!(e instanceof ApiError && e.status === 409 && diaryDate)) return
            // 한 달의 일기는 최대 31개
            const page = await getDiariesApi(0, 31, diaryDate.slice(0, 7)).catch(() => null)
            setExistingId(page?.items?.find((item) => item.diaryDate === diaryDate)?.diaryId ?? null)
        }
    })

    const submit = () => {
        if (!content.trim()) {
            setFormError("내용을 입력해주세요.")
            return
        }
        setFormError(null)
        mutate({ diaryDate: date, content })
    }

    return (
        <View className="gap-4">
            {error && <ApiErrorMessage error={error} />}
            {existingId && (
                <Pressable
                    className="items-center rounded-2xl border border-slate-200 bg-white py-3"
                    onPress={() => router.replace(`/diaries/${existingId}`)}
                >
                    <Text className="font-semibold">그 날 일기 보러 가기</Text>
                </Pressable>
            )}

            <View className="gap-1 rounded-3xl border border-slate-200 bg-white p-5">
                <TextInput
                    multiline
                    textAlignVertical="top"
                    maxLength={MAX_LENGTH}
                    placeholder="한 줄만 써도 충분해요"
                    placeholderTextColor="#94a3b8"
                    value={content}
                    onChangeText={setContent}
                    className="min-h-40 text-base"
                />
                <Text className="self-end text-xs text-slate-500">{content.length} / {MAX_LENGTH}</Text>
            </View>
            {formError && <Text accessibilityRole="alert" className="text-sm text-red-600">{formError}</Text>}

            {/* 노트 아래: 오늘의 기분, 마음 날씨 */}
            {children}

            <Pressable
                accessibilityRole="button"
                disabled={isPending}
                onPress={submit}
                className={`h-12 items-center justify-center rounded-2xl bg-[#2f66e8] ${isPending ? "opacity-50" : ""}`}
            >
                <Text className="text-base font-bold text-white">{isPending ? "저장 중..." : "작성 완료"}</Text>
            </Pressable>
        </View>
    );
}
