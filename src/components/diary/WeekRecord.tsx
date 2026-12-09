import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import SproutCharacter from "@/components/common/SproutCharacter";
import { weekdayOf } from "@/lib/date";
import { DiaryHomeDTO } from "@/types/diary.type";

// 이번 주 기록: 쓴 날은 일기 보기, 안 쓴 지난 날은 그 날짜로 쓰기
export default function WeekRecord({ home }: { home: DiaryHomeDTO }) {
    return (
        <View className="gap-3 rounded-3xl border border-slate-200 bg-white p-5">
            <View className="flex-row items-center justify-between">
                <Text className="text-lg font-bold">이번 주 기록</Text>
                <Text className="text-sm font-semibold text-[#2f66e8]">{home.week.writtenCount}일 작성</Text>
            </View>

            <View className="flex-row justify-between">
                {home.week.days.map((day) => {
                    const isFuture = day.date > home.today
                    const label = `${weekdayOf(day.date)}요일 ${day.hasDiary ? "일기 보기" : "일기 쓰기"}`
                    const border = day.isToday
                        ? "border-2 border-solid border-[#2f66e8]"
                        : day.hasStamp ? "border border-solid border-slate-300" : "border border-dashed border-slate-300"

                    const onPress = () => {
                        if (day.diaryId) router.push(`/diaries/${day.diaryId}`)
                        else router.push(`/diaries/new?date=${day.date}`)
                    }

                    return (
                        <View key={day.date} className="items-center gap-1">
                            <Pressable
                                accessibilityLabel={label}
                                disabled={isFuture && !day.diaryId}
                                onPress={onPress}
                                className={`size-10 items-center justify-center overflow-hidden rounded-full bg-[#f6f7fb] ${border}`}
                            >
                                {day.hasStamp && <SproutCharacter size={32} />}
                            </Pressable>
                            <Text className={day.isToday ? "text-sm font-bold text-[#2f66e8]" : "text-sm text-slate-500"}>
                                {weekdayOf(day.date)}
                            </Text>
                        </View>
                    );
                })}
            </View>
        </View>
    );
}
