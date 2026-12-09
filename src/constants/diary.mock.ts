import { ApiError } from "@/lib/api"
import { DIARY_EDIT_DAYS, daysBetween, todayKst } from "@/lib/date"
import { DiaryCreateRequestDTO, DiaryCreateResponseDTO, DiaryHomeDTO, DiaryItemDTO, DiaryPageDTO } from "@/types/diary.type"
import { MoodDTO, MoodLevel, MoodRecordDetailDTO, MoodRecordDTO, MoodRecordSaveDTO, MoodTag } from "@/types/mood.type"

// 개발 중 서버가 꺼져 있을 때만 쓰는 예시 데이터 (withDevMock 참고)
// 새로 쓴 일기와 마음 기록은 메모리에만 저장된다 (앱을 다시 켜면 사라진다)

const shiftDate = (date: string, delta: number) => {
    const d = new Date(`${date}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() + delta)
    return d.toISOString().slice(0, 10)
}

const levelOf = (score: number): MoodLevel => score >= 4 ? "good" : score === 3 ? "neutral" : "bad"
const mood = (score: number, tag: string | null): MoodDTO => ({ score, level: levelOf(score), tag })

// 예시 일기의 날짜는 고정이다. 오늘 기준으로 계산하면 날짜가 바뀔 때마다 같은 날짜 칸의 내용이 달라진다
// 오늘은 비워 둔다 ("오늘 일기 쓰기"로 직접 쓸 수 있게)
const SAMPLE_BASE_DATE = "2026-12-08"
// [기준일에서 며칠 전, 내용, 기분]
const SAMPLES: [number, string, MoodDTO | null][] = [
    [1, "어제 못 잔 잠을 몰아서 잤다. 일어나니 해가 저물고 있었지만 오랜만에 몸이 가벼웠다.", mood(4, "평온")],
    [2, "아침에 일어나기가 너무 힘들었다. 그래도 점심에 먹은 따뜻한 국물이 위로가 됐다.", mood(3, null)],
    [3, "동생이 보내준 사진을 한참 들여다봤다. 보고 싶다는 말을 못 하고 그냥 웃어넘겼다.", mood(2, "외로움")],
    [5, "산책길에 낙엽이 많이 쌓여 있었다. 바스락 소리가 좋아서 일부러 천천히 걸었다.", mood(4, "평온")],
    [6, "병원 다녀온 날. 선생님이 요즘 잘 버티고 있다고 말해주셨다. 그 말이 하루 종일 맴돌았다.", mood(4, "감사")],
    [8, "별일 없이 지나간 하루. 이런 날도 필요하다는 생각이 들었다.", mood(3, null)],
    [9, "친구가 갑자기 연락 와서 저녁을 같이 먹었다. 오랜만에 소리 내어 웃었다.", mood(4, "기쁨")],
    [11, "머리가 무겁고 아무것도 하기 싫었다. 누워서 천장만 보다가 하루가 갔다.", mood(2, "무기력")],
    [12, "내일 있을 일이 자꾸 걱정돼서 잠이 오지 않는다. 심호흡을 열 번 했다.", mood(2, "불안")],
    [13, "하늘은 안보고 다닌지 몇 달 된 거 같아 고개를 들어 봤다. 유난히 맑은 날이었다.", mood(4, "평온")],
    [14, "왜 가해자들은 잘만 싸돌아다니는데\n피해자들만 자기 돈으로 치료를 받아야 되는걸까", mood(3, null)],
    [15, "그림 단체 전시회 참여한 지 벌써 1년이 되어간다.\n작지만 즐거웠던 전시였다.", mood(4, "평온")],
    [16, "퇴근하고 천천히 동네를 한 바퀴 걸었다. 바람이 선선해서 마음이 차분해졌다.", mood(4, "평온")],
    [18, "오랜만에 늦잠을 잤다. 특별히 한 건 없지만 하루가 느리게 흘러가서 나쁘지 않았다.", mood(3, null)],
    [20, "회사 일이 몰려서 점심도 거르고 일했다. 집에 오니 아무것도 하기 싫었다.", mood(2, "무기력")],
    [22, "엄마가 보내준 반찬을 먹었다. 따뜻한 밥 한 끼가 고마운 저녁이었다.", mood(4, "감사")],
    [24, "친구와 통화하다가 한참을 웃었다. 오늘은 마음이 가벼웠다.", mood(4, "기쁨")],
    [27, "새로 산 노트에 첫 줄을 적었다. 뭘 써야 할지 몰라서 날씨만 적고 덮었다.", mood(3, null)],
    [30, "비가 오는 소리를 들으며 책을 읽었다. 조용해서 좋았다.", mood(4, "평온")],
    [33, "이유 없이 눈물이 났다. 울고 나니 조금 후련해졌다.", mood(2, "우울")],
    [36, "작은 일인데도 해냈다는 생각이 들었다. 설거지를 미루지 않았다.", mood(4, "뿌듯함")],
]

// 최신 날짜순
let diaries: DiaryItemDTO[] | null = null
const records = new Map<string, MoodRecordDTO>() // 날짜 -> 마음 기록

const ensureDiaries = () => {
    if (!diaries) {
        diaries = [...SAMPLES].reverse().map(([daysAgo, content, m], i) => {
            const diaryDate = shiftDate(SAMPLE_BASE_DATE, -daysAgo)
            // 일기의 기분은 그날 마음 기록에서 온다 (카드의 배지와 상세의 마음 날씨가 같도록 기록도 함께 만든다)
            if (m) {
                records.set(diaryDate, {
                    emotionId: i + 1, recordDate: diaryDate, moodScore: m.score, moodTag: m.tag as MoodTag | null, memo: null, isShared: false
                })
            }
            return { diaryId: i + 1, diaryDate, content, mood: m, createdAt: `${diaryDate}T21:00:00`, updatedAt: null }
        })
    }
    return diaries
}

// 마음 기록이 있으면 그 기록을 배지에 쓴다
const withRecord = (diary: DiaryItemDTO): DiaryItemDTO => {
    const record = records.get(diary.diaryDate)
    return record ? { ...diary, mood: mood(record.moodScore, record.moodTag) } : diary
}

const sorted = () => [...ensureDiaries()].sort((a, b) => b.diaryDate.localeCompare(a.diaryDate)).map(withRecord)

export const mockDiaryHome = (): DiaryHomeDTO => {
    const today = todayKst()
    const monday = new Date(`${today}T00:00:00Z`)
    monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7))
    const mondayDate = monday.toISOString().slice(0, 10)

    const days = Array.from({ length: 7 }, (_, i) => {
        const date = shiftDate(mondayDate, i)
        const found = ensureDiaries().find((diary) => diary.diaryDate === date)
        return { date, isToday: date === today, hasDiary: !!found, hasStamp: !!found, diaryId: found?.diaryId ?? null }
    })
    const writtenCount = days.filter((day) => day.hasDiary).length

    return {
        nickname: "숨표",
        today,
        todayDiaryId: days.find((day) => day.isToday)?.diaryId ?? null,
        week: { writtenCount, stampCount: writtenCount, days },
        totalStampCount: ensureDiaries().length,
        recentDiaries: sorted().slice(0, 7)
    }
}

export const mockDiaries = (offset: number, limit: number, month?: string): DiaryPageDTO => {
    const all = sorted().filter((diary) => !month || diary.diaryDate.startsWith(month))
    return {
        totalCount: all.length,
        totalPages: Math.ceil(all.length / limit),
        offset,
        limit,
        items: all.slice(offset, offset + limit)
    }
}

export const mockDiary = (diaryId: string) => {
    const found = ensureDiaries().find((diary) => String(diary.diaryId) === diaryId)
    if (!found) throw new ApiError(404, "일기를 찾을 수 없습니다.")
    return found
}

export const mockCreateDiary = (dto: DiaryCreateRequestDTO): DiaryCreateResponseDTO => {
    const list = ensureDiaries()
    const diaryDate = dto.diaryDate ?? todayKst()
    if (list.some((diary) => diary.diaryDate === diaryDate)) throw new ApiError(409, "이미 그 날의 일기가 있습니다.")

    const created: DiaryItemDTO = {
        diaryId: Math.max(0, ...list.map((diary) => diary.diaryId)) + 1,
        diaryDate,
        content: dto.content,
        mood: null,
        createdAt: new Date().toISOString(),
        updatedAt: null
    }
    list.push(created)
    return {
        ...created,
        stamp: { stampDate: diaryDate, weekStampCount: mockDiaryHome().week.stampCount, totalStampCount: list.length }
    }
}

export const mockUpdateDiary = (diaryId: number, content: string): DiaryItemDTO => {
    const list = ensureDiaries()
    const index = list.findIndex((diary) => diary.diaryId === diaryId)
    if (index < 0) throw new ApiError(404, "일기를 찾을 수 없습니다.")
    if (daysBetween(list[index].diaryDate, todayKst()) > DIARY_EDIT_DAYS) {
        throw new ApiError(400, `작성한 지 ${DIARY_EDIT_DAYS}일이 지난 일기는 수정할 수 없습니다.`)
    }
    list[index] = { ...list[index], content, updatedAt: new Date().toISOString() }
    return list[index]
}

// ---- 마음 기록 (마음 날씨 + 키워드) ----

export const mockMoodRecord = (day: string): MoodRecordDetailDTO => {
    ensureDiaries() // 예시 일기의 마음 기록을 먼저 만든다
    return { record: records.get(day) ?? null, doneMissions: [] }
}

export const mockCreateMood = (recordDate: string, dto: MoodRecordSaveDTO): MoodRecordDTO => {
    const record: MoodRecordDTO = {
        emotionId: records.size + 1,
        recordDate,
        moodScore: dto.moodScore,
        moodTag: dto.moodTag,
        memo: null,
        isShared: false
    }
    records.set(recordDate, record)
    return record
}

export const mockUpdateMood = (emotionId: number, dto: MoodRecordSaveDTO): MoodRecordDTO => {
    const found = [...records.values()].find((record) => record.emotionId === emotionId)
    if (!found) throw new ApiError(404, "마음 기록을 찾을 수 없습니다.")
    const updated = { ...found, ...dto }
    records.set(found.recordDate, updated)
    return updated
}

