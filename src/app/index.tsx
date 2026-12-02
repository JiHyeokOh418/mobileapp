import { Redirect } from 'expo-router';

import useAuthStore from '@/stores/useAuthStore';

// 앱 진입 분기: 저장된 로그인 토큰이 있으면 홈, 없으면 로그인
// 토큰 확인은 스플래시 작업(_layout.tsx 의 BOOT_TASKS)이 하고, 끝날 때까지는 스플래시가 화면을 덮고 있다
export default function Index() {
  const isAuthChecked = useAuthStore((state) => state.isAuthChecked);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);

  if (!isAuthChecked) return null;

  return <Redirect href={isLoggedIn ? '/home' : '/login'} />;
}
