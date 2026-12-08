import type { CalendarSchedule } from '@/apis/calendar.api';
import { toDateKey } from '@/lib/time';

/** 한 주에 그릴 띠지 하나 */
export interface WeekBar {
  schedule: CalendarSchedule;
  /** 시작 칸 (0 = 일요일) */
  startCol: number;
  /** 몇 칸에 걸치는지 */
  span: number;
  /** 몇째 줄 (0 = 날짜 바로 아래) */
  lane: number;
}

export interface WeekBarLayout {
  bars: WeekBar[];
  /** 칸(0~6)마다 줄이 모자라 숨긴 일정 수 → "+N" 으로 표시 */
  hidden: number[];
}

/**
 * 한 주(7칸)에 걸치는 일정을 겹치지 않게 줄에 배치한다.
 * - 먼저 시작하는 일정, 시작이 같으면 긴 일정을 위쪽 줄에
 * - 빈 줄이 없으면 새 줄, maxLanes 를 넘으면 숨기고 칸마다 개수를 센다
 */
export function layoutWeekBars(week: (string | null)[], schedules: CalendarSchedule[], maxLanes: number): WeekBarLayout {
  const hidden = Array<number>(7).fill(0);
  const days = week.filter((d): d is string => d !== null);
  if (days.length === 0) return { bars: [], hidden };
  const first = days[0];
  const last = days[days.length - 1];

  const laneEnds: number[] = []; // 줄마다 마지막으로 차지한 칸
  const bars: WeekBar[] = [];

  schedules
    .map((s) => {
      const from = toDateKey(new Date(s.startAt));
      const to = toDateKey(new Date(s.endAt ?? s.startAt));
      return { s, from, to: to < from ? from : to };
    })
    .filter(({ from, to }) => from <= last && to >= first) // 이번 주에 걸치는 것만
    .sort((a, b) => a.from.localeCompare(b.from) || b.to.localeCompare(a.to))
    .forEach(({ s, from, to }) => {
      // 주 밖에서 시작·끝나면 이번 주 첫 칸·끝 칸까지만 그린다
      const startCol = week.indexOf(from < first ? first : from);
      const endCol = week.indexOf(to > last ? last : to);

      let lane = laneEnds.findIndex((end) => end < startCol); // 비어 있는 줄
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(endCol);
      } else {
        laneEnds[lane] = endCol;
      }

      if (lane < maxLanes) bars.push({ schedule: s, startCol, span: endCol - startCol + 1, lane });
      else for (let c = startCol; c <= endCol; c += 1) hidden[c] += 1;
    });

  return { bars, hidden };
}
