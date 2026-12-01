import { Stack } from 'expo-router';

// 마이페이지 하위(탭바 없음): 내 정보 수정(03) / 마음 돌아보기(09·10)
export default function MyPageStackLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
