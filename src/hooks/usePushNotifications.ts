import { useQueryClient } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';

import type { PushNotificationData } from '@/apis/notification.api';
import { NOTIFICATIONS_QUERY_KEY, useReadNotification } from '@/hooks/useNotifications';
import { notificationTarget } from '@/lib/notificationTarget';
import { registerPushToken } from '@/lib/pushNotifications';

/**
 * 앱 푸시 (로그인 뒤 화면인 탭 레이아웃에서 한 번 쓴다).
 * - 푸시 토큰을 서버에 등록한다. (앱을 켤 때마다 → 같은 기기에서 다른 계정으로 로그인해도 이 계정으로 바뀐다)
 * - 푸시가 오면 알림 목록(홈 종 아이콘 점)을 다시 불러온다.
 * - 푸시를 누르면 읽음 처리하고 알림 목록과 같은 화면으로 간다. (앱이 꺼져 있을 때 누른 푸시도)
 */
export function usePushNotifications() {
  const queryClient = useQueryClient();
  const { mutate: readNotification } = useReadNotification();

  useEffect(() => {
    void registerPushToken();

    const open = (response: Notifications.NotificationResponse) => {
      Notifications.clearLastNotificationResponse();
      const data = response.notification.request.content.data as PushNotificationData;
      readNotification(data.notificationId);
      const target = notificationTarget(data);
      if (target) router.push(target);
    };

    const last = Notifications.getLastNotificationResponse();
    if (last) open(last);

    const received = Notifications.addNotificationReceivedListener(() => {
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    });
    const tapped = Notifications.addNotificationResponseReceivedListener(open);
    return () => {
      received.remove();
      tapped.remove();
    };
  }, [queryClient, readNotification]);
}
