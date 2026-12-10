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

const PAGE_SIZE = 20 // 한 페이지(화면)에 보여줄 일기 개수
const MIN_MONTH = "1900-01"

// 한 달(비어 있으면 전체)의 한 페이지 조회
const listQuery = (month: string, page: number) => ({
    queryKey: ["diaries", "list", "all", month, page],
    queryFn: () => getDiariesApi(page * PAGE_SIZE, PAGE_SIZE, month || undefined),
    retry: false
})

// 이번 달(최신) -> 지난달 -> ... 순서로 이전 일자를 본다. "전체"에서 ◀를 누르면 이번 달로 간다
const previousMonth = (month: string, thisMonth: string) =>
    month === "" ? thisMonth : month > MIN_MONTH ? shiftMonth(month, -1) : undefined
const nextMonth = (month: string, thisMonth: string) =>
    month !== "" && month < thisMonth ? shiftMonth(month, 1) : undefined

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

// 한 달(비어 있으면 전체)의 화면. 밀 때 옆에 보이는 달도 이걸로 그린다
function MonthView({ month, page, onMonth, onPage }: {
    month: string,
    page: number,
    onMonth: (month: string) => void,
    onPage: (page: number) => void
}) {
    const today = todayKst()
    const thisMonth = today.slice(0, 7)

    // 이전 달·페이지의 일기를 남겨 두지 않는다 (달 표시와 일기가 어긋나 보이지 않게)
    const { data, error, isPending } = useQuery(listQuery(month, page))

    const previous = previousMonth(month, thisMonth)
    const next = nextMonth(month, thisMonth)

    return (
        <>
            <DiaryHeader title="전체 일기" backHref="/diaries" />

            {/* 월 선택: 이전 달, 다음 달로 넘긴다 (비어 있으면 전체) */}
            <View className="flex-row items-center gap-2">
                <OutlineButton label="◀" disabled={!previous} onPress={() => previous && onMonth(previous)} />
                <Text className="flex-1 text-center font-semibold">{month ? formatMonth(month) : "전체"}</Text>
                <OutlineButton label="▶" disabled={!next} onPress={() => next && onMonth(next)} />
                <OutlineButton label="전체" disabled={!month} onPress={() => onMonth("")} />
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
                            <OutlineButton label="이전" disabled={page === 0} onPress={() => onPage(page - 1)} />
                            <Text className="text-sm">{page + 1} / {data.totalPages}</Text>
                            <OutlineButton
                                label="다음"
                                disabled={page + 1 >= data.totalPages}
                                onPress={() => onPage(page + 1)}
                            />
                        </View>
                    )}
                </>
            )}
        </>
    );
}

// 전체보기: 이번 달부터 월별로 보여주고, 한 달에 20개가 넘으면 다음 페이지로 나눈다
export default function DiaryAllScreen() {

    const thisMonth = todayKst().slice(0, 7)
    const [month, setMonth] = useState(thisMonth) // 처음에는 이번 달, 비어 있으면 전체
    const [page, setPage] = useState(0)

    const changeMonth = (value: string) => {
        setMonth(value)
        setPage(0)
    }

    const previous = previousMonth(month, thisMonth)
    const next = nextMonth(month, thisMonth)
    const sideView = (value: string) => <MonthView month={value} page={0} onMonth={changeMonth} onPage={setPage} />

    return (
        // 오른쪽으로 밀면 이전 달(과거), 왼쪽으로 밀면 다음 달(최근)
        <DiaryScreen
            scrollResetKey={`${month}-${page}`}
            swipePages={{
                key: month,
                previous: previous ? () => changeMonth(previous) : undefined,
                next: next ? () => changeMonth(next) : undefined,
                previousView: previous ? sideView(previous) : undefined,
                nextView: next ? sideView(next) : undefined
            }}
        >
            <MonthView month={month} page={page} onMonth={changeMonth} onPage={setPage} />
        </DiaryScreen>
    );
}
