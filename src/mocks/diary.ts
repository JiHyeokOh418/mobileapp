/**
 * 11·12 마음 일기 mock (PNG 값 그대로).
 * 11 은 오늘이 11/19(목), 12 PNG 는 11/22 일기라서 둘 다 넣어 둔다.
 */

export const DIARY_TODAY = '2026-11-19';
export const DIARY_MAX = 1000;

/** 11 지난 일기 배지 (평온 = 민트, 보통 = 노랑) */
export type DiaryTone = 'calm' | 'normal';

export interface Diary {
  date: string;
  /** 배지 글자 (없으면 배지 숨김) */
  tag: { label: string; tone: DiaryTone } | null;
  content: string;
}

export const diaries: Diary[] = [
  {
    date: '2026-11-22',
    tag: null,
    content:
      '일어나는 게 너무 힘든 하루였다. 무슨 생각을 하면서 지내는지 모르겠다. 너무 쳐지는 것 같아서 분리수거를 하니 그나마 괜찮아지는 것 같았다.',
  },
  {
    date: '2026-11-19',
    tag: { label: '평온', tone: 'calm' },
    content: '하늘은 안보고 다닌지 몇 달 된 거 같아 고개를 들어 봤다. 유난히 맑은 날이었다.',
  },
  {
    date: '2026-11-18',
    tag: { label: '보통', tone: 'normal' },
    content: '왜 가해자들은 잘만 싸돌아다니는데\n피해자들만 자기 돈으로 치료를 받아야 되는걸까',
  },
  {
    date: '2026-11-17',
    tag: { label: '평온', tone: 'calm' },
    content: '그림 단체 전시회 참여한 지 벌써 1년이 되어간다.\n작지만 즐거웠던 전시였었다.',
  },
  // 11/16 본문은 PNG 에서 잘려 보이지 않아 비워 둠
  { date: '2026-11-16', tag: { label: '평온', tone: 'calm' }, content: '' },
];

/** 11 이번 주 기록 (월 → 일) */
export const diaryWeekDates = [
  '2026-11-16',
  '2026-11-17',
  '2026-11-18',
  '2026-11-19',
  '2026-11-20',
  '2026-11-21',
  '2026-11-22',
];

export const findDiary = (date: string) => diaries.find((d) => d.date === date);
