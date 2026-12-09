// 백엔드 app/schema/mood_record_schema.py, calendar_schema.py 기준

export type MoodLevel = "good" | "neutral" | "bad"

// 마음 키워드 10개
export const MOOD_TAGS = ["평온", "기쁨", "감사", "설렘", "뿌듯함", "피곤", "불안", "우울", "외로움", "무기력"] as const
export type MoodTag = typeof MOOD_TAGS[number]

// 일기 카드에 붙는 그날 기분
export interface MoodDTO {
    score: number; // 1~5
    level: MoodLevel;
    tag: string | null;
}

// 마음 기록 1개
export interface MoodRecordDTO {
    emotionId: number;
    recordDate: string;
    moodScore: number;
    moodTag: MoodTag | null;
    memo: string | null;
    isShared: boolean;
}

// 날짜별 상세 (그 날 기록이 없으면 record가 null)
export interface MoodRecordDetailDTO {
    record: MoodRecordDTO | null;
    doneMissions: string[];
}

export interface MoodRecordSaveDTO {
    moodScore: number;
    moodTag: MoodTag | null;
}
