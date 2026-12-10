import { router, type Href } from 'expo-router';

import { toDateKey } from '@/lib/time';

/** 화면 기록을 모두 지우고 href 로 이동 (뒤로 가기로 이전 화면에 돌아가지 않게). 예) 로그인 만료, 진료 예약 확정 뒤 홈 */
export function resetTo(href: Href) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}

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
