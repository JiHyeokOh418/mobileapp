import { Redirect } from 'expo-router';

// 앱 진입 시 홈 탭으로 이동
export default function Index() {
  return <Redirect href="/login" />;
}
