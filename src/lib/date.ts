const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"]

const KST_OFFSET_MS = 9 * 60 * 60 * 1000

// 오늘 날짜 "YYYY-MM-DD" (백엔드와 같은 한국 시간 기준)
// Intl의 timeZone 옵션은 기기마다 지원이 달라 UTC+9를 직접 더해 계산한다
export const todayKst = () => new Date(Date.now() + KST_OFFSET_MS).toISOString().slice(0, 10)

// "YYYY-MM-DD"의 요일
export const weekdayOf = (date: string) => WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()]

// "2026-11-19" -> "11월 19일 (목)", 올해가 아니면 연도를 붙인다
export const formatDiaryDate = (date: string, today: string) => {
    const [year, month, day] = date.split("-").map(Number)
    const prefix = date.slice(0, 4) === today.slice(0, 4) ? "" : `${year}년 `
    return `${prefix}${month}월 ${day}일 (${weekdayOf(date)})`
}

// 일기는 쓴 날로부터 이 날수까지만 고칠 수 있다 (백엔드 EDIT_DAYS_LIMIT와 같은 값)
export const DIARY_EDIT_DAYS = 7

// from부터 to까지 지난 날수
export const daysBetween = (from: string, to: string) =>
    (Date.parse(to) - Date.parse(from)) / (1000 * 60 * 60 * 24)

// "YYYY-MM"에서 delta개월 이동한 "YYYY-MM"
export const shiftMonth = (month: string, delta: number) => {
    const [year, mon] = month.split("-").map(Number)
    const moved = new Date(Date.UTC(year, mon - 1 + delta, 1))
    return `${moved.getUTCFullYear()}-${String(moved.getUTCMonth() + 1).padStart(2, "0")}`
}

// "2026-11" -> "2026년 11월"
export const formatMonth = (month: string) => {
    const [year, mon] = month.split("-").map(Number)
    return `${year}년 ${mon}월`
}
