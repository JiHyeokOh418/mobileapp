import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getDiariesApi } from "@/apis/diary.api";
import ApiErrorMessage from "@/components/common/ApiErrorMessage";
import Loading from "@/components/common/Loading";
import DiaryCard from "@/components/diary/DiaryCard";
import DiaryHeader from "@/components/diary/DiaryHeader";
import DiaryScreen from "@/components/diary/DiaryScreen";
import { formatMonth, shiftMonth, todayKst } from "@/lib/date";

const PAGE_SIZE = 20 // 서버에서 한 번에 가져올 일기 개수 (서버 최대 100)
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

// 전체보기 (월별 보기, 스크롤하면 이어서 불러오기)
export default function DiaryAllScreen() {

    const [month, setMonth] = useState("") // 비어 있으면 전체
    const today = todayKst()
    const thisMonth = today.slice(0, 7)

    const { data, error, isPending, hasNextPage, isFetching, isFetchingNextPage, fetchNextPage } = useInfiniteQuery({
        queryKey: ["diaries", "list", "all", month],
        queryFn: ({ pageParam }) => getDiariesApi(pageParam, PAGE_SIZE, month || undefined),
        initialPageParam: 0,
        getNextPageParam: (lastPage) => {
            const next = lastPage.offset + lastPage.limit
            return next < lastPage.totalCount ? next : undefined
        },
        retry: false
    })
    const diaries = data?.pages.flatMap((page) => page.items ?? []) ?? []
    const totalCount = data?.pages[0]?.totalCount

    // 실패한 뒤에는 스크롤로 다시 시도하지 않는다 ("더 보기"를 눌러 다시 시도)
    const loadMore = () => {
        if (hasNextPage && !isFetching && !error) fetchNextPage()
    }

    // ◀ ▶ 버튼과 좌우 밀기가 같이 쓴다 (갈 달이 없으면 undefined)
    const showPreviousMonth = month === "" || month > MIN_MONTH
        ? () => setMonth(shiftMonth(month || thisMonth, -1))
        : undefined
    const showNextMonth = month !== "" && month < thisMonth
        ? () => setMonth(shiftMonth(month, 1))
        : undefined

    return (
        // 오른쪽으로 밀면 이전 달, 왼쪽으로 밀면 다음 달
        <DiaryScreen onEndReached={loadMore} swipePages={{ previous: showPreviousMonth, next: showNextMonth }}>
            <DiaryHeader title="전체 일기" backHref="/diaries" />

            {/* 월 선택: 이전 달, 다음 달로 넘긴다 (비어 있으면 전체) */}
            <View className="flex-row items-center gap-2">
                <OutlineButton
                    label="◀"
                    disabled={!showPreviousMonth}
                    onPress={() => showPreviousMonth?.()}
                />
                <Text className="flex-1 text-center font-semibold">{month ? formatMonth(month) : "전체"}</Text>
                <OutlineButton
                    label="▶"
                    disabled={!showNextMonth}
                    onPress={() => showNextMonth?.()}
                />
                <OutlineButton label="전체" disabled={!month} onPress={() => setMonth("")} />
            </View>

            {isPending && <Loading />}

            {data && (
                <>
                    <Text className="px-1 text-sm text-slate-500">
                        {totalCount ? `${totalCount}개의 일기` : "작성한 일기가 없습니다."}
                    </Text>

                    <View className="gap-3">
                        {diaries.map((diary) => (
                            <DiaryCard key={diary.diaryId} diary={diary} today={today} />
                        ))}
                    </View>
                </>
            )}

            {error && <ApiErrorMessage error={error} />}

            {/* 스크롤이 생기지 않는 큰 화면이나 불러오기에 실패했을 때를 위한 버튼 */}
            {hasNextPage && (
                <View className="items-center">
                    <OutlineButton
                        label={isFetchingNextPage ? "불러오는 중..." : "더 보기"}
                        disabled={isFetching}
                        onPress={() => fetchNextPage()}
                    />
                </View>
            )}
        </DiaryScreen>
    );
}
