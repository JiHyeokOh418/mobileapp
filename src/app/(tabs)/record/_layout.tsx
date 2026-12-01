import { Stack } from 'expo-router';

// 기록 탭 안 화면(탭바 유지): 기록 메뉴 / 캘린더(04) / 마음 일기 목록(11)
export default function RecordTabLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
