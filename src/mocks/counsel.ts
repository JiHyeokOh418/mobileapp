export interface OngoingCounsel {
  title: string;
  /** 시작 시각 (HH:mm) */
  startedAt: string;
  turnCount: number;
}

export interface CounselStat {
  key: string;
  value: string;
  label: string;
}

export interface CounselHistoryItem {
  id: string;
  dateLabel: string;
  preview: string;
}

export const ongoingCounsel: OngoingCounsel = {
  title: '오늘의 상담',
  startedAt: '09:12',
  turnCount: 5,
};

export const counselStats: CounselStat[] = [
  { key: 'monthly', value: '3회', label: '이번 달 상담' },
  { key: 'avgDuration', value: '8분', label: '평균 상담 시간' },
  { key: 'streak', value: '5회', label: '연속 완료' },
];

export const counselHistory: CounselHistoryItem[] = [
  { id: '20261110', dateLabel: '11월 10일 (화)', preview: '요즘 잠을 잘 못 자요...' },
  { id: '20261103', dateLabel: '11월 3일 (화)', preview: '회사 일이 너무 부담돼서...' },
  { id: '20261026', dateLabel: '10월 26일 (월)', preview: '오랜만에 산책을 했어요...' },
];
