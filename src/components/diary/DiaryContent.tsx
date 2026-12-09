import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateDiaryApi } from "@/apis/diary.api";
import ApiErrorMessage from "@/components/common/ApiErrorMessage";
import { DIARY_EDIT_DAYS, daysBetween, todayKst } from "@/lib/date";
import { DiaryDTO } from "@/types/diary.type";

const MAX_LENGTH = 5000

// 일기 본문: 보기 상태에서 "수정하기"를 누르면 그 자리에서 고친다 (삭제 기능은 없고, 7일이 지나면 고칠 수 없다)
export default function DiaryContent({ diary }: { diary: DiaryDTO }) {

    const queryClient = useQueryClient()
    const editable = daysBetween(diary.diaryDate, todayKst()) <= DIARY_EDIT_DAYS
    const [draft, setDraft] = useState<string | null>(null) // null이면 보기 상태
    const [formError, setFormError] = useState<string | null>(null)

    const { mutate, error, isPending, reset } = useMutation({
        mutationFn: (content: string) => updateDiaryApi(diary.diaryId, content),
        onSuccess: async () => {
            // 상세, 목록, 첫 화면의 일기를 모두 새로 읽은 뒤 보기 상태로 돌아간다
            await queryClient.invalidateQueries({ queryKey: ["diaries"] })
            setDraft(null)
        }
    })

    const close = () => {
        setDraft(null)
        setFormError(null)
        reset()
    }

    const save = () => {
        if (draft === null) return
        if (!draft.trim()) {
            setFormError("내용을 입력해주세요.")
            return
        }
        setFormError(null)
        mutate(draft)
    }

    if (draft === null) {
        return (
            <View className="gap-3">
                <View className="min-h-40 rounded-3xl border border-slate-200 bg-white p-5">
                    <Text className="text-base">{diary.content}</Text>
                </View>
                {editable ? (
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                            reset()
                            setDraft(diary.content)
                        }}
                        className="h-12 items-center justify-center rounded-2xl bg-[#2f66e8]"
                    >
                        <Text className="text-base font-bold text-white">수정하기</Text>
                    </Pressable>
                ) : (
                    <Text className="px-1 text-center text-sm text-slate-500">
                        작성한 지 {DIARY_EDIT_DAYS}일이 지난 일기는 수정할 수 없어요.
                    </Text>
                )}
            </View>
        );
    }

    return (
        <View className="gap-3">
            {error && <ApiErrorMessage error={error} />}

            <View className="gap-1 rounded-3xl border border-[#2f66e8] bg-white p-5">
                <TextInput
                    autoFocus
                    multiline
                    textAlignVertical="top"
                    maxLength={MAX_LENGTH}
                    value={draft}
                    onChangeText={setDraft}
                    editable={!isPending}
                    className="min-h-40 text-base"
                />
                <Text className="self-end text-xs text-slate-500">{draft.length} / {MAX_LENGTH}</Text>
            </View>
            {formError && <Text accessibilityRole="alert" className="text-sm text-red-600">{formError}</Text>}

            <View className="flex-row gap-3">
                <Pressable
                    accessibilityRole="button"
                    disabled={isPending}
                    onPress={close}
                    className="h-12 flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-white"
                >
                    <Text className="text-base font-bold text-slate-600">취소</Text>
                </Pressable>
                <Pressable
                    accessibilityRole="button"
                    disabled={isPending}
                    onPress={save}
                    className={`h-12 flex-1 items-center justify-center rounded-2xl bg-[#2f66e8] ${isPending ? "opacity-50" : ""}`}
                >
                    <Text className="text-base font-bold text-white">{isPending ? "저장 중..." : "저장"}</Text>
                </Pressable>
            </View>
        </View>
    );
}
