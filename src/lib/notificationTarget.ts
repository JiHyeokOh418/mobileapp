/**
 * 알림을 누르면 갈 화면 (알림 목록·앱 푸시 공용).
 * 대상 id 가 없는 진료 알림은 연락 대기 화면으로, 갈 곳이 없는 알림(공지·시스템)은 null.
 */
import type { Href } from 'expo-router';

import type { AppNotification } from '@/apis/notification.api';

export function notificationTarget(
  n: Pick<AppNotification, 'notificationType' | 'requestId' | 'appointmentId'>,
): Href | null {
  switch (n.notificationType) {
    case 'appointment':
      return n.appointmentId ? { pathname: '/care/confirm/[id]', params: { id: n.appointmentId } } : '/care/waiting';
    case 'chat':
      return n.requestId ? { pathname: '/care/chat/[id]', params: { id: n.requestId } } : '/care/waiting';
    case 'request':
      return '/care/waiting';
    case 'schedule':
      return '/record/calendar';
    default:
      return null;
  }
}
