import { Stack } from 'expo-router';

/** 캘린더·일기 목록으로 바로 들어와도 맨 아래에 기록 메뉴(index)를 깔아 둔다 → 뒤로가기가 기록 메뉴로 */
export const unstable_settings = { initialRouteName: 'index' };

// 기록 탭 안 화면(탭바 유지): 기록 메뉴 / 캘린더(04) / 마음 일기 목록(11)
export default function RecordTabLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
