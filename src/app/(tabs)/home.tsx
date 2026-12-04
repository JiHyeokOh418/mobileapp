import { useQueryClient } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';

import type { AppNotification } from '@/apis/notification.api';
import CareList from '@/components/home/CareList';
import CharacterCard from '@/components/home/CharacterCard';
import GreetingHeader from '@/components/home/GreetingHeader';
import PointSummary from '@/components/home/PointSummary';
import WeekCard from '@/components/home/WeekCard';
import { DEFAULT_CHARACTER_LAYERS } from '@/components/character/characterProfile';
import ScreenContainer from '@/components/layout/ScreenContainer';
import NotificationPopover from '@/components/notification/NotificationPopover';
import { recentNotifications } from '@/components/notification/notificationView';
import { TODAY_CARE_TASK_QUERY_KEY, useTodayCareTasks } from '@/hooks/useCareTask';
import { useCharacter } from '@/hooks/useCharacter';
import { ME_QUERY_KEY, useMe } from '@/hooks/useMe';
import { NOTIFICATIONS_QUERY_KEY, useNotifications, useOpenNotification } from '@/hooks/useNotifications';
import { homeUser, weekDays } from '@/mocks/home';

// 화면-03 홈
export default function Home() {
  const me = useMe();
  const character = useCharacter().data;
  // 서버가 그날 첫 /users/me 호출 때 '일일 접속'을 완료 처리하므로, 그 응답(성공·실패) 뒤에 일일목표를 조회한다
  const careTasks = useTodayCareTasks(me.isFetched).data;

  // 알림: 30일 안의 알림만 본다 (서버 unreadCount 는 30일 지난 알림도 세므로 목록 기준으로 계산)
  // 종의 점은 안 읽은 알림이 있는지, 팝오버는 최신 알림 1건
  const recent = recentNotifications(useNotifications().data?.items ?? []);
  const hasUnreadNotification = recent.some((notification) => notification.readAt === null);
  const latestNotification = recent[0] ?? null;
  const [isNotificationOpen, setNotificationOpen] = useState(false);
  const openNotification = useOpenNotification();
  const onPressPopoverNotification = (notification: AppNotification) => {
    setNotificationOpen(false);
    openNotification(notification);
  };
  const onPressViewAllNotifications = () => {
    setNotificationOpen(false);
    router.push('/alarm');
  };

  // 탭 화면은 다른 화면에 다녀와도 다시 마운트되지 않고 캐시(5분)도 남아 있어서,
  // 상담·마음 기록·일기 등에서 미션을 달성하고 돌아와도 예전 값이 보인다.
  // 홈에 다시 들어올 때마다 일일목표와 포인트를 다시 불러온다 (첫 진입은 위 조회가 처리)
  const queryClient = useQueryClient();
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: TODAY_CARE_TASK_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    }, [queryClient]),
  );

  return (
    <ScreenContainer>
      <GreetingHeader
        nickname={homeUser.nickname}
        hasUnreadNotification={hasUnreadNotification}
        isNotificationOpen={isNotificationOpen}
        onPressProfile={() => router.push('/mypage')}
        onPressNotification={() => setNotificationOpen(true)}
      />
      <NotificationPopover
        visible={isNotificationOpen}
        latest={latestNotification}
        onClose={() => setNotificationOpen(false)}
        onPressNotification={onPressPopoverNotification}
        onPressViewAll={onPressViewAllNotifications}
      />
      <View className="h-4" />
      <CharacterCard
        characterName={character?.title ?? null}
        totalPoints={me.data?.pointBalance ?? null}
        character={character ?? DEFAULT_CHARACTER_LAYERS}
        // TODO: "마음이와 대화하기" CTA → 상담 대화 화면 연결
      />
      <View className="h-4" />
      <WeekCard days={weekDays} daysTogether={homeUser.daysTogether} />
      <View className="h-5" />
      <CareList items={careTasks?.missions ?? []} onPressViewAll={() => router.push('/mission')} />
      <View className="h-2.5" />
      <PointSummary todayPoints={careTasks?.earnedToday ?? 0} onPressMyPoints={() => router.push('/points')} />
    </ScreenContainer>
  );
}
