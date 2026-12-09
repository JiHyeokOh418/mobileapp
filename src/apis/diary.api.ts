import { apiFetch } from "@/lib/api"
import { mockCreateDiary, mockDiaries, mockDiary, mockDiaryHome, mockUpdateDiary } from "@/constants/diary.mock"
import { withDevMock } from "@/constants/withDevMock"
import {
    DiaryCreateRequestDTO,
    DiaryCreateResponseDTO,
    DiaryDTO,
    DiaryHomeDTO,
    DiaryPageDTO
} from "@/types/diary.type"

// 일기 화면 (인사말, 이번 주 기록, 지난 일기)
export const getDiaryHomeApi = () =>
    withDevMock(() => apiFetch<DiaryHomeDTO>("/diaries/home"), mockDiaryHome)

// 일기 목록 (최신 날짜순, month: "YYYY-MM"이면 해당 월만)
export const getDiariesApi = (offset: number, limit: number, month?: string) => {
    const params = new URLSearchParams({ offset: String(offset), limit: String(limit) })
    if (month) params.set("month", month)
    return withDevMock(
        () => apiFetch<DiaryPageDTO>(`/diaries?${params.toString()}`),
        () => mockDiaries(offset, limit, month)
    )
}

// 일기 상세
export const getDiaryApi = (diaryId: string) =>
    withDevMock(
        () => apiFetch<DiaryDTO>(`/diaries/${encodeURIComponent(diaryId)}`),
        () => mockDiary(diaryId)
    )

// 일기 작성
export const createDiaryApi = (dto: DiaryCreateRequestDTO) =>
    withDevMock(
        () => apiFetch<DiaryCreateResponseDTO>("/diaries", { method: "POST", body: JSON.stringify(dto) }),
        () => mockCreateDiary(dto)
    )

// 일기 수정 (내용만 바뀐다)
export const updateDiaryApi = (diaryId: number, content: string) =>
    withDevMock(
        () => apiFetch<DiaryDTO>(`/diaries/${diaryId}`, { method: "PATCH", body: JSON.stringify({ content }) }),
        () => mockUpdateDiary(diaryId, content)
    )

// 일기 삭제 API는 만들지 않는다
