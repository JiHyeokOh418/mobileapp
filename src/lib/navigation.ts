import { router, type Href } from 'expo-router';

/** 뒤로 갈 화면이 없으면(알림·딥링크로 바로 들어온 경우) fallback 으로 */
export function goBack(fallback: Href = '/home') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
