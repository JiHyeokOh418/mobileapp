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
      {/*
        화면-16 캐릭터: 탭바에서는 숨기고 라우트만 유지.
        SDK 58 에서 href: null 은 hidden 처리되어 진입 시 리다이렉트되므로 쓰지 않는다 (BottomTabBar 의 TABS 에 없어서 버튼이 안 그려짐).
      */}
      <Tabs.Screen name="character" options={{ title: '캐릭터' }} />
      {/*
        마이페이지(01·02): 탭바는 보이되 버튼은 없음.
        SDK 58 에서 href: null 은 hidden 처리되어 진입 시 리다이렉트되므로 쓰지 않는다.
        BottomTabBar 의 TABS 에 없어서 버튼이 안 그려지고, 활성 표시는 ACTIVE_TAB_ALIAS 로 마이룸.
      */}
      <Tabs.Screen name="mypage" options={{ title: '마이페이지' }} />
    </Tabs>
  );
}
