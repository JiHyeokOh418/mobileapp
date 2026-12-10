import { Stack } from 'expo-router';

// 마이페이지(숨김 탭): 메인(01, 탭바 있음) / 내 정보(02)·캘린더·마음 일기(2뎁스라 탭바 없음, BottomTabBar 에서 숨김)
export default function MyPageTabLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
