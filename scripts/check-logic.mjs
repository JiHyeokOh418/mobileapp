// 순수 로직 확인: node scripts/check-logic.mjs (Node 22.6+ 의 TS 타입 제거 실행 사용)
import assert from 'node:assert/strict';
import { formatDate, formatDateTime, formatDuration, toDateKey } from '../src/lib/time.ts';

assert.equal(formatDate('2026-12-09'), '12월 9일 (수)');
assert.equal(formatDate('2026-11-10'), '11월 10일 (화)');
assert.equal(formatDateTime(new Date(2026, 11, 9, 14, 0)), '12월 9일 (수) 오후 2:00');
assert.equal(formatDateTime(new Date(2026, 11, 9, 0, 5)), '12월 9일 (수) 오전 12:05');
assert.equal(formatDuration(440), '7시간 20분');
assert.equal(formatDuration(40), '40분');
assert.equal(formatDuration(420), '7시간');
assert.equal(toDateKey(new Date(2026, 0, 3)), '2026-01-03');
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
