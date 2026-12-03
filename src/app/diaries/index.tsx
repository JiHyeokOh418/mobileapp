import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Href, router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getDiariesApi, getDiaryHomeApi } from "@/apis/diary.api";
import ApiErrorMessage from "@/components/common/ApiErrorMessage";
import Loading from "@/components/common/Loading";
import SproutCharacter from "@/components/common/SproutCharacter";
import DiaryCard from "@/components/diary/DiaryCard";
import BottomNav from "@/components/common/BottomNav";
import DiaryHeader,{ ROUND_BUTTON_CLASS } from "@/components/diary/DiaryHeader";
import DiaryScreen from "@/components/diary/DiaryScreen";
import WeekRecord from "@/components/diary/WeekRecord";

// 첫 화면에 보여줄 지난 일기 개수
const RECENT_COUNT = 7

// 마음 일기 첫 화면
export default function DiaryHomeScreen() {

    const { data: home, error, isPending } = useQuery({
        queryKey: ["diaries", "home"],
        queryFn: getDiaryHomeApi,
        staleTime: 0, // 날짜가 바뀌면 "오늘"도 바뀌므로 들어올 때마다 다시 조회
        retry: false
    })

    // 일기 화면 API의 지난 일기는 5개까지라서 목록 API로 가져온다
    const { data: recent, error: recentError } = useQuery({
        queryKey: ["diaries", "list", "recent"],
        queryFn: () => getDiariesApi(0, RECENT_COUNT),
        staleTime: 0,
        retry: false
    })
    const recentDiaries = recent?.items ?? []

    // 하루 1개라서 오늘 일기가 이미 있으면 그 일기를 보여준다 (수정 불가)
    const writeHref: Href = home?.todayDiaryId ? `/diaries/${home.todayDiaryId}` : "/diaries/new"

    return (
        <DiaryScreen footer={<BottomNav active="record" />}>
            <DiaryHeader
                title="마음 일기"
                backHref="/"
                action={
                    <Pressable
                        accessibilityLabel="전체 일기 보기"
                        className={ROUND_BUTTON_CLASS}
                        onPress={() => router.push("/diaries/all")}
                    >
                        <Ionicons name="chevron-forward" size={20} color="#2f66e8" />
                    </Pressable>
                }
            />

            {/* 쓰기 버튼은 조회 결과와 상관없이 항상 맨 위에서 누를 수 있다 */}
            <View className="gap-4 rounded-3xl border border-slate-200 bg-white p-5">
                <View className="flex-row items-center gap-3">
                    <SproutCharacter size={64} />
                    <View className="flex-1 rounded-2xl bg-[#f6f7fb] p-4">
                        <Text className="font-bold">
                            {home?.nickname && `${home.nickname}님, `}오늘 마음은 어땠어요?
                        </Text>
                        <Text className="text-sm text-slate-500">한 줄만 써도 충분해요</Text>
                    </View>
                </View>
                <Pressable
                    accessibilityRole="button"
                    className="h-12 flex-row items-center justify-center gap-2 rounded-2xl bg-[#2f66e8]"
                    onPress={() => router.push(writeHref)}
                >
                    <Ionicons name="pencil" size={18} color="#ffffff" />
                    <Text className="text-base font-bold text-white">
                        {home?.todayDiaryId ? "오늘 일기 보기" : "오늘 일기 쓰기"}
                    </Text>
                </Pressable>
            </View>

            {isPending && <Loading />}
            {error && <ApiErrorMessage error={error} />}

            {home && !error && (
                <>
                    <WeekRecord home={home} />

                    <View className="flex-row items-center justify-between px-1">
                        <Text className="text-lg font-bold">지난 일기</Text>
                        <Pressable onPress={() => router.push("/diaries/all")}>
                            <Text className="text-sm text-slate-500">전체보기</Text>
                        </Pressable>
                    </View>

                    {recentError && <ApiErrorMessage error={recentError} />}
                    {recent && !recentDiaries.length && (
                        <Text className="px-1 text-sm text-slate-500">아직 작성한 일기가 없습니다.</Text>
                    )}
                    {/* 지난 일기 목록만 따로 스크롤된다 (안쪽 스크롤) */}
                    <ScrollView
                        className="max-h-96"
                        contentContainerClassName="gap-3"
                        nestedScrollEnabled
                        showsVerticalScrollIndicator
                    >
                        {recentDiaries.map((diary) => (
                            <DiaryCard key={diary.diaryId} diary={diary} today={home.today} />
                        ))}
                    </ScrollView>
                </>
            )}
        </DiaryScreen>
    );
}
