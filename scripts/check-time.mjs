// 날짜 표기 확인: node scripts/check-time.mjs (Node 22.6+ 의 TS 타입 제거 실행 사용)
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
