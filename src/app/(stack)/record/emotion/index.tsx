import { Redirect } from 'expo-router';

import { toDateKey } from '@/lib/time';

// 화면-12 마음 기록: 오늘 날짜의 마음 기록 화면(08)에서 쓰기·고치기를 한다
export default function EmotionToday() {
  return <Redirect href={{ pathname: '/record/emotion/[date]', params: { date: toDateKey(new Date()) } }} />;
}
