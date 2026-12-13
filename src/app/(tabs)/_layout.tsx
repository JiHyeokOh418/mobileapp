import { Tabs } from 'expo-router/js-tabs';

import BottomTabBar from '@/components/layout/BottomTabBar';
import TabTransitionProvider from '@/components/layout/transition/TabTransitionProvider';
import { usePushNotifications } from '@/hooks/usePushNotifications';

/**
 * 하단 Footer 탭바는 여기서 한 번만 렌더링되어 탭 이동 시에도 유지된다.
 * 탭 라벨·아이콘은 src/components/layout/BottomTabBar.tsx 의 TABS 에서 관리한다.
 * 탭 사이 이동 연출(구름·검정·화이트)은 TabTransitionProvider 가 탭 화면·탭바 위를 덮어서 그린다.
 * 앱 푸시(토큰 등록·누르면 화면 이동)도 여기서 켠다. (로그인·필수 동의를 마친 뒤에만 그려지는 레이아웃)
 */
export default function TabsLayout() {
  usePushNotifications();

  return (
    <TabTransitionProvider>
      <Tabs
        tabBar={(props) => <BottomTabBar {...props} />}
        screenOptions={{ headerShown: false }}
        // 뒤로가기: 첫 탭(홈) 대신 직전에 있던 탭으로
        backBehavior="history"
      >
        <Tabs.Screen name="home" options={{ title: '홈' }} />
        <Tabs.Screen name="counsel" options={{ title: '대화' }} />
        <Tabs.Screen name="record" options={{ title: '기록' }} />
        <Tabs.Screen name="my" options={{ title: '마이룸' }} />
        {/* 화면-16 캐릭터는 마이룸(my)이 대신한다 */}
        {/*
          마이페이지(01·02): 탭바는 보이되 버튼은 없음.
          SDK 58 에서 href: null 은 hidden 처리되어 진입 시 리다이렉트되므로 쓰지 않는다.
          BottomTabBar 의 TABS 에 없어서 버튼이 안 그려지고, 어느 탭도 활성으로 보이지 않는다.
        */}
        <Tabs.Screen name="mypage" options={{ title: '마이페이지' }} />
      </Tabs>
    </TabTransitionProvider>
  );
}
