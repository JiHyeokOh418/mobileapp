import { useLocalSearchParams } from "expo-router";
import DiaryHeader from "@/components/diary/DiaryHeader";
import DiaryScreen from "@/components/diary/DiaryScreen";
import MoodPicker from "@/components/diary/MoodPicker";
import DiaryWrite from "@/components/diary/DiaryWrite";
import { formatDiaryDate, todayKst } from "@/lib/date";

// 일기 작성. 이번 주 기록에서 날짜를 눌러 들어오면 ?date=YYYY-MM-DD
export default function DiaryNewScreen() {

    const { date } = useLocalSearchParams<{ date?: string }>()
    const today = todayKst()
    const diaryDate = date && /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= today ? date : today

    return (
        <DiaryScreen>
            <DiaryHeader title={formatDiaryDate(diaryDate, today)} backHref="/diaries" />
            {/* 날짜가 바뀌면 입력 중이던 내용을 비우도록 key를 준다 */}
            <DiaryWrite key={diaryDate} date={diaryDate}>
                <MoodPicker key={diaryDate} date={diaryDate} title={diaryDate === today ? "오늘의 마음" : "그날의 마음"} />
            </DiaryWrite>
        </DiaryScreen>
    );
}
