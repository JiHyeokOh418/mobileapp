import { Redirect } from 'expo-router';

import useAuthStore from '@/stores/useAuthStore';

// 앱 진입 분기: 로그인 안 됨 → 로그인, 필수 동의 전 → 약관 동의, 그 외 → 홈
// 토큰·동의 확인은 스플래시 작업(_layout.tsx 의 BOOT_TASKS)이 하고, 끝날 때까지는 스플래시가 화면을 덮고 있다
export default function Index() {
  const isAuthChecked = useAuthStore((state) => state.isAuthChecked);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const needsConsent = useAuthStore((state) => state.needsConsent);

  if (!isAuthChecked) return null;
  if (!isLoggedIn) return <Redirect href="/login" />;

  return <Redirect href={needsConsent ? '/signup/terms' : '/home'} />;
}
