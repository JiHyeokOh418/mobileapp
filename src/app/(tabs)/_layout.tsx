import { Tabs } from 'expo-router/js-tabs';

import BottomTabBar from '@/components/layout/BottomTabBar';

/**
 * 하단 Footer 탭바는 여기서 한 번만 렌더링되어 탭 이동 시에도 유지된다.
 * 탭 라벨·아이콘은 src/components/layout/BottomTabBar.tsx 의 TABS 에서 관리한다.
 */
export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <BottomTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="home" options={{ title: '홈' }} />
      <Tabs.Screen name="counsel" options={{ title: '대화' }} />
      <Tabs.Screen name="record" options={{ title: '기록' }} />
      <Tabs.Screen name="my" options={{ title: '마이룸' }} />
      {/* 화면-16 캐릭터: 탭바에서는 숨기고 라우트만 유지 */}
      <Tabs.Screen name="character" options={{ href: null }} />
    </Tabs>
  );
}
