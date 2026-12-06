/**
 * 수면 기록 API (S3). 새 화면용이라 mock 없이 실제 API만 쓴다.
 * - 날짜(recordDate)는 일어난 날. 사용자당 날짜 하나에 1건 (자동 기록 포함, 겹치면 409)
 * - 잠든 시각이 일어난 시각보다 늦거나, 미래이거나, 24시간을 넘으면 400
 */
import { apiRequest } from '@/apis/client';
import type { Page } from '@/apis/page';

export interface SleepRecord {
  sleepId: number;
  /** "2026-12-06" 일어난 날 */
  recordDate: string;
  sleepAt: string;
  wakeAt: string;
  sleepMinutes: number;
  source: 'manual' | 'auto';
  createdAt: string;
  updatedAt: string;
}

export interface SleepRecordInput {
  /** 시간대가 붙은 ISO 시각 */
  sleepAt: string;
  wakeAt: string;
  recordDate?: string;
}

export const sleepApi = {
  // ponytail: 최근 100건만 받음 (서버 최대). 지난 기록이 더 많아지면 offset 으로 더 불러오기 추가
  list: () => apiRequest<Page<SleepRecord>>('/sleep-records', { query: { offset: 0, limit: 100 } }),
  create: (input: SleepRecordInput) => apiRequest<SleepRecord>('/sleep-records', { method: 'POST', body: input }),
  update: (id: number, input: Partial<SleepRecordInput>) =>
    apiRequest<SleepRecord>(`/sleep-records/${id}`, { method: 'PATCH', body: input }),
  remove: (id: number) => apiRequest<null>(`/sleep-records/${id}`, { method: 'DELETE' }),
};
