// 순수 로직 확인: node scripts/check-logic.mjs (Node 22.6+ 의 TS 타입 제거 실행 사용)
import assert from 'node:assert/strict';
import { formatDate, formatDateTime, formatDuration, parseBirth, shiftMonth, toDateKey, toMonthKey, weekDateKeys } from '../src/lib/time.ts';

assert.equal(formatDate('2026-12-09'), '12월 9일 (수)');
assert.equal(formatDate('2026-11-10'), '11월 10일 (화)');
assert.equal(formatDateTime(new Date(2026, 11, 9, 14, 0)), '12월 9일 (수) 오후 2:00');
assert.equal(formatDateTime(new Date(2026, 11, 9, 0, 5)), '12월 9일 (수) 오전 12:05');
assert.equal(formatDuration(440), '7시간 20분');
assert.equal(formatDuration(40), '40분');
assert.equal(formatDuration(420), '7시간');
assert.equal(toDateKey(new Date(2026, 0, 3)), '2026-01-03');
// 주·월 키 (12/9 수요일 → 12/7 월 ~ 12/13 일, 달을 넘는 주)
assert.deepEqual(weekDateKeys('2026-12-09'), ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
assert.equal(weekDateKeys('2026-12-13')[0], '2026-12-07');
assert.deepEqual([weekDateKeys('2026-12-01')[0], weekDateKeys('2026-12-01')[6]], ['2026-11-30', '2026-12-06']);
assert.equal(toMonthKey('2026-12-09'), '2026-12');
assert.equal(shiftMonth('2026-12', 1), '2027-01');
assert.equal(shiftMonth('2026-01', -1), '2025-12');
// 생년월일 입력 → 서버 날짜
const now = new Date(2026, 11, 7);
assert.equal(parseBirth('2001.05.22', now), '2001-05-22');
assert.equal(parseBirth(' 2001-05-22 ', now), '2001-05-22');
assert.equal(parseBirth('2001.02.30', now), null);
assert.equal(parseBirth('2001.5.22', now), null);
assert.equal(parseBirth('2027.01.01', now), null);
console.log('time ok');

// 지난 상담 요약 (디자인 예시: 이번 달 2회 · 평균 18분 · 연속 완료 3회)
const { toCounselItems, computeCounselStats, groupByMonth } = await import('../src/lib/counselHistory.ts');
const s = (id, start, min, endReason, status = 'ended') => ({
  id, status, sessionType: 'night', startedAt: new Date(start).toISOString(),
  endedAt: new Date(new Date(start).getTime() + min * 60000).toISOString(), endReason,
});
const items = toCounselItems([
  s(1, '2026-11-10T09:12:00', 18, 'completed'),
  s(2, '2026-12-05T21:02:00', 21, 'completed'),
  s(3, '2026-11-23T13:30:00', 4, 'user'),
  s(4, '2026-12-02T08:47:00', 15, 'completed'),
  s(5, '2026-11-27T22:15:00', 18, 'completed'),
  { id: 6, status: 'missed', sessionType: 'night', startedAt: null, endedAt: null },
]);
assert.deepEqual(items.map((i) => i.id), [2, 4, 5, 3, 1]);
assert.deepEqual(computeCounselStats(items, new Date(2026, 11, 6)), { monthCount: 2, monthAvgMinutes: 18, completedStreak: 3 });
assert.deepEqual(groupByMonth(items).map((g) => [g.label, g.items.length]), [['12월', 2], ['11월', 3]]);
assert.equal(items.find((i) => i.id === 3).stoppedEarly, true);
console.log('counsel ok');

// 수면 시각 계산 (디자인 예시)
const { resolveSleep, minutesBetween, weekBars, defaultWakeDay } = await import('../src/lib/sleep.ts');
const t = (h, m) => new Date(2000, 0, 1, h, m);
const day = new Date(2026, 11, 6);
const night = resolveSleep(day, t(23, 40), t(7, 0));
assert.equal(night.sleepAt.getDate(), 5);
assert.equal(minutesBetween(night.sleepAt, night.wakeAt), 440); // 7시간 20분
const late = resolveSleep(day, t(0, 20), t(7, 0));
assert.equal(minutesBetween(late.sleepAt, late.wakeAt), 400); // 6시간 40분
assert.equal(resolveSleep(day, t(7, 30), t(7, 0)), null); // 시각 오류
assert.equal(minutesBetween(...Object.values(resolveSleep(day, t(13, 0), t(15, 0)))), 120); // 낮잠
const week = weekBars([{ recordDate: '2026-11-30', sleepMinutes: 400 }, { recordDate: '2026-12-06', sleepMinutes: 440 }, { recordDate: '2026-11-29', sleepMinutes: 999 }], new Date(2026, 11, 6));
assert.deepEqual(week.bars.map((b) => b.minutes), [400, null, null, null, null, null, 440]);
assert.equal(week.avg, 420);
assert.equal(week.bars[6].isToday, true);
// 기본 일어난 날: 오전 7시 전에 열면 어제, 지나면 오늘
assert.equal(defaultWakeDay(t(7, 0), new Date(2026, 11, 7, 6, 30)).getDate(), 6);
assert.equal(defaultWakeDay(t(7, 0), new Date(2026, 11, 7, 7, 0)).getDate(), 7);
assert.equal(defaultWakeDay(t(7, 0), new Date(2026, 11, 1, 2, 0)).getMonth(), 10);
console.log('sleep ok');
