// 백엔드 app/schema/diary_schema.py 기준
import { MoodDTO } from "@/types/mood.type"

export interface DiaryDTO {
    diaryId: number;
    diaryDate: string; // "YYYY-MM-DD"
    content: string;
    createdAt: string;
    updatedAt: string | null; // 일기는 수정할 수 없어 항상 null
}

export interface DiaryPageDTO {
    totalCount: number;
    totalPages: number;
    offset: number;
    limit: number;
    items: DiaryItemDTO[] | null;
}

// 일기 카드 1장 (목록, "지난 일기")
export interface DiaryItemDTO extends DiaryDTO {
    mood: MoodDTO | null; // 그날 기분 기록이 없으면 null
}

// 이번 주 기록의 하루 칸
export interface DiaryWeekDayDTO {
    date: string;
    isToday: boolean;
    hasDiary: boolean;
    hasStamp: boolean;
    diaryId: number | null;
}

// 일기 화면
export interface DiaryHomeDTO {
    nickname: string | null;
    today: string; // 오늘 (한국 시간)
    todayDiaryId: number | null;
    week: {
        writtenCount: number;
        stampCount: number;
        days: DiaryWeekDayDTO[]; // 월~일 7칸
    };
    totalStampCount: number;
    recentDiaries: DiaryItemDTO[];
}

// 작성 요청 (diaryDate를 보내지 않으면 오늘, 한국 시간 기준)
export interface DiaryCreateRequestDTO {
    diaryDate?: string;
    content: string; // 1~5000자
}

export interface DiaryCreateResponseDTO extends DiaryDTO {
    stamp: DiaryStampDTO;
}

export interface DiaryStampDTO {
    stampDate: string;
    weekStampCount: number;
    totalStampCount: number;
}
