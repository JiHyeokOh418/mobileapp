/** 지난 상담 기록(S1) 계산: 목록 정리·월별 묶기·요약 3칸. 요약 전용 API 가 없어 프론트에서 계산한다 */
import type { PastSession } from '@/apis/chat.api';

export interface CounselItem {
  id: number;
  startedAt: string;
  endedAt: string | null;
  /** 대화 시간(분), 최소 1 */
  minutes: number;
  /** 끝까지 마치지 못한 상담 (endReason 이 completed 가 아님) */
  stoppedEarly: boolean;
  /** 서버 session_type (morning·lunch·evening·night·assessment·intake·counseling) */
  sessionType: string;
}

/** 시작했고 끝난 상담만 (예약·놓침·취소·진행 중은 뺌), 최근 순 */
export function toCounselItems(sessions: PastSession[]): CounselItem[] {
  return sessions
    .filter((s) => s.startedAt && (s.status === 'ended' || s.status === 'abandoned'))
    .map((s) => {
      const start = new Date(s.startedAt!).getTime();
      const end = s.endedAt ? new Date(s.endedAt).getTime() : start;
      return {
        id: s.id,
        startedAt: s.startedAt!,
        endedAt: s.endedAt ?? null,
        minutes: Math.max(1, Math.round((end - start) / 60000)),
        stoppedEarly: s.endReason !== 'completed',
        sessionType: s.sessionType,
      };
    })
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export interface CounselStats {
  monthCount: number;
  /** 이번 달 평균(분). 이번 달 상담이 없으면 null */
  monthAvgMinutes: number | null;
  /** 가장 최근부터 이어서 끝까지 마친 상담 수 */
  completedStreak: number;
}

export function computeCounselStats(items: CounselItem[], now = new Date()): CounselStats {
  const month = items.filter((i) => {
    const d = new Date(i.startedAt);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });
  const streakEnd = items.findIndex((i) => i.stoppedEarly);
  return {
    monthCount: month.length,
    monthAvgMinutes: month.length ? Math.round(month.reduce((sum, i) => sum + i.minutes, 0) / month.length) : null,
    completedStreak: streakEnd === -1 ? items.length : streakEnd,
  };
}

/** 월별 묶음 [{ label: '12월', items }] (최근 순 유지) */
export function groupByMonth(items: CounselItem[]): { key: string; label: string; items: CounselItem[] }[] {
  const groups: { key: string; label: string; items: CounselItem[] }[] = [];
  for (const item of items) {
    const d = new Date(item.startedAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const last = groups[groups.length - 1];
    if (last?.key === key) last.items.push(item);
    else groups.push({ key, label: `${d.getMonth() + 1}월`, items: [item] });
  }
  return groups;
}
