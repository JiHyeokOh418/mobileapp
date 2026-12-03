import { Stack } from 'expo-router';

// 마이페이지(숨김 탭, 탭바 유지): 메인(01) / 내 정보(02)
export default function MyPageTabLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
