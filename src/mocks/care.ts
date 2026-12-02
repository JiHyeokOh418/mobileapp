import type { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

/** 05·06 오늘의 작은 돌봄 mock (PNG 값 그대로) */

export type CareIcon = ComponentProps<typeof MaterialCommunityIcons>['name'];

export interface CareItem {
  id: string;
  title: string;
  /** '+10P · 저녁 약' 처럼 포인트와 설명을 합친 한 줄 */
  desc: string;
  icon: CareIcon;
}

/** 05·06 기준 '오늘' */
export const careDateKey = '2026-11-22';
export const careDateLabel = '11월 22일 일요일';
export const careDateShortLabel = '11월 22일 (일)';
export const todayPoints = 50;

/** 기록한 날(05) 해 볼 만한 것 */
export const suggestedCares: CareItem[] = [
  { id: 'health', title: '건강 챙기기', desc: '+10P · 저녁 약', icon: 'pill' },
  { id: 'diary', title: '한 줄 일기', desc: '+30P · 한 줄이면 충분해요', icon: 'pencil-outline' },
  { id: 'talk', title: '마음이와 대화', desc: '+50P · 5분 이상 이야기해요', icon: 'chat-outline' },
];

/** 쉬는 날(06) 해 볼 만한 것 */
export const restDayCares: CareItem[] = [
  { id: 'sun', title: '햇살 5분 쬐기', desc: '+10P · 창가에 잠깐 서 있어도 돼요', icon: 'white-balance-sunny' },
  { id: 'medicine', title: '약 챙겨 먹기', desc: '+10P · 저녁 약', icon: 'pill' },
  { id: 'talk', title: '마음이와 대화', desc: '+50P · 아무 말이나 괜찮아요', icon: 'chat-outline' },
];

/** 오늘 한 일 (05). 마음 기록하기는 오늘 기록 시각으로 채운다 */
export const doneCares: CareItem[] = [{ id: 'walk', title: '10분 산책', desc: '+20P · 오후 6:30', icon: 'shoe-print' }];

export const upcomingAppointment: CareItem = {
  id: 'visit',
  title: '정기 진료',
  desc: '11월 28일 (금) 오후 2:00 · 6일 남았어요',
  icon: 'calendar-check-outline',
};
