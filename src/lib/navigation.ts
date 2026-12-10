import { router, type Href } from 'expo-router';

import { toDateKey } from '@/lib/time';

/** 뒤로 갈 화면이 없으면(알림·딥링크로 바로 들어온 경우) fallback 으로 */
export function goBack(fallback: Href = '/home') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/**
 * 오늘 마음 기록 상세.
 * /record/emotion(오늘 날짜로 넘겨 주는 화면)을 거치면 화면이 두 번 넘어가 보여서, 오늘 날짜로 바로 간다
 */
export const todayEmotionHref = (): Href => ({
  pathname: '/record/emotion/[date]',
  params: { date: toDateKey(new Date()) },
});
