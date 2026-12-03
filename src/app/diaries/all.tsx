import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { getDiariesApi } from "@/apis/diary.api";
import ApiErrorMessage from "@/components/common/ApiErrorMessage";
import Loading from "@/components/common/Loading";
import DiaryCard from "@/components/diary/DiaryCard";
import DiaryHeader from "@/components/diary/DiaryHeader";
import DiaryScreen from "@/components/diary/DiaryScreen";
import { formatMonth, shiftMonth, todayKst } from "@/lib/date";

const LIMIT = 15 // 한 페이지에 보여줄 일기 개수
const MIN_MONTH = "1900-01"

function OutlineButton({ label, disabled, onPress }: { label: string, disabled?: boolean, onPress: () => void }) {
    return (
        <Pressable
            disabled={disabled}
            onPress={onPress}
            className={`rounded-xl border border-slate-200 bg-white px-4 py-2 ${disabled ? "opacity-50" : ""}`}
        >
            <Text className="text-sm">{label}</Text>
        </Pressable>
    );
}

// 전체보기 (월별 보기, 나눠 보기)
export default function DiaryAllScreen() {

    const [month, setMonth] = useState("") // 비어 있으면 전체
    const [page, setPage] = useState(0)
    const today = todayKst()
    const thisMonth = today.slice(0, 7)

    const { data, error, isPending } = useQuery({
        queryKey: ["diaries", "list", month, page],
        queryFn: () => getDiariesApi(page * LIMIT, LIMIT, month || undefined),
        retry: false
    })

    const changeMonth = (value: string) => {
        setMonth(value)
        setPage(0)
    }

    return (
        <DiaryScreen>
            <DiaryHeader title="전체 일기" backHref="/diaries" />

            {/* 월 선택: 이전 달, 다음 달로 넘긴다 (비어 있으면 전체) */}
            <View className="flex-row items-center gap-2">
                <OutlineButton
                    label="◀"
                    disabled={month !== "" && month <= MIN_MONTH}
                    onPress={() => changeMonth(shiftMonth(month || thisMonth, -1))}
                />
                <Text className="flex-1 text-center font-semibold">{month ? formatMonth(month) : "전체"}</Text>
                <OutlineButton
                    label="▶"
                    disabled={month === "" || month >= thisMonth}
                    onPress={() => changeMonth(shiftMonth(month, 1))}
                />
                <OutlineButton label="전체" disabled={!month} onPress={() => changeMonth("")} />
            </View>

            {isPending && <Loading />}
            {error && <ApiErrorMessage error={error} />}

            {data && !error && (
                <>
                    <Text className="px-1 text-sm text-slate-500">
                        {data.totalCount ? `${data.totalCount}개의 일기` : "작성한 일기가 없습니다."}
                    </Text>

                    <View className="gap-3">
                        {data.items?.map((diary) => (
                            <DiaryCard key={diary.diaryId} diary={diary} today={today} />
                        ))}
                    </View>

                    {data.totalPages > 1 && (
                        <View className="flex-row items-center justify-center gap-3">
                            <OutlineButton label="이전" disabled={page === 0} onPress={() => setPage(page - 1)} />
                            <Text className="text-sm">{page + 1} / {data.totalPages}</Text>
                            <OutlineButton
                                label="다음"
                                disabled={page + 1 >= data.totalPages}
                                onPress={() => setPage(page + 1)}
                            />
                        </View>
                    )}
                </>
            )}
        </DiaryScreen>
    );
}
