import { Stack } from 'expo-router';

/** 캘린더·일기 목록으로 바로 들어와도 맨 아래에 기록 메뉴(index)를 깔아 둔다 → 뒤로가기가 기록 메뉴로 */
export const unstable_settings = { initialRouteName: 'index' };

// 기록 탭 안 화면: 기록 메뉴(탭바 있음) / 캘린더(04)·마음 일기 목록(11)(2뎁스라 탭바 없음, BottomTabBar 에서 숨김)
export default function RecordTabLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
