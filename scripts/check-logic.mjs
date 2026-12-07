// 순수 로직 확인: node scripts/check-logic.mjs (Node 22.6+ 의 TS 타입 제거 실행 사용)
import assert from 'node:assert/strict';
import { dayHeaderLabel, formatTimeRange, groupByDay, remindLabel, formatDate, formatDateTime, formatDuration, parseBirth, shiftMonth, toDateKey, toMonthKey, weekDateKeys } from '../src/lib/time.ts';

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
// 일정(화면-20): 알림 문구, 시간 범위, 날짜 묶음
const start = new Date(2026, 11, 15, 14, 0).toISOString();
const before = (m) => new Date(new Date(start).getTime() - m * 60000).toISOString();
assert.deepEqual([10, 30, 60, 1440].map((m) => remindLabel(start, before(m))), ['10분 전 알림', '30분 전 알림', '1시간 전 알림', '1일 전 알림']);
assert.equal(remindLabel(start, null), null);
assert.equal(formatTimeRange(start, new Date(2026, 11, 15, 14, 30).toISOString()), '오후 2:00 ~ 2:30');
assert.equal(formatTimeRange(new Date(2026, 11, 15, 11, 30).toISOString(), start), '오전 11:30 ~ 오후 2:00');
assert.equal(formatTimeRange(start, null), '오후 2:00');
assert.equal(dayHeaderLabel('2026-12-10', new Date(2026, 11, 10, 9)), '12월 10일 (목) · 오늘');
assert.equal(dayHeaderLabel('2026-12-11', new Date(2026, 11, 10, 9)), '12월 11일 (금)');
const grouped = groupByDay([new Date(2026, 11, 10, 9), new Date(2026, 11, 10, 23, 59), new Date(2026, 11, 11, 0, 1)], (d) => d);
assert.deepEqual(grouped.map((g) => [g.key, g.items.length]), [['2026-12-10', 2], ['2026-12-11', 1]]);
console.log('time ok');

// 운동 기록(화면-11): 시간 합계 (시간 없는 기록 제외), 종류 중복 제거
const { summarizeExercises } = await import('../src/lib/exercise.ts');
const ex = summarizeExercises([
  { exerciseType: '산책', durationMinutes: 30 },
  { exerciseType: '스트레칭', durationMinutes: null },
  { exerciseType: '산책', durationMinutes: 45 },
]);
assert.deepEqual(ex, { count: 3, minutes: 75, types: ['산책', '스트레칭'] });
assert.equal(formatDuration(ex.minutes), '1시간 15분');
assert.equal(summarizeExercises([{ exerciseType: '요가', durationMinutes: null }]).minutes, null);
assert.equal(summarizeExercises([]).count, 0);
// 이번 주 월~일: 일요일은 그 주 월요일부터, 월요일은 그날부터
assert.equal(weekDateKeys('2026-12-13')[0], '2026-12-07');
assert.equal(weekDateKeys('2026-12-14')[0], '2026-12-14');
console.log('exercise ok');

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
