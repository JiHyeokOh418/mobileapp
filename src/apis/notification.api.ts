/**
 * 알림 API (S5).
 * - 위기(crisis) 알림은 서버가 환자에게 보내지 않는다.
 * - 목록을 받아도 읽음 처리되지 않는다. 한 건씩 POST /{id}/read (여러 번 불러도 처음 읽은 시각 유지)
 * - 모두 읽음: POST /read-all
 * - 앱 푸시 토큰: PUT·DELETE /push-token (등록하면 새 알림이 앱 푸시로도 온다)
 */
import { apiRequest } from '@/apis/client';
import type { Page } from '@/apis/page';

export type NotificationType = 'schedule' | 'notice' | 'system' | 'request' | 'appointment' | 'chat';

export interface AppNotification {
  notificationId: number;
  notificationType: NotificationType;
  title: string;
  content: string | null;
  createdAt: string;
  /** null 이면 안 읽음 */
  readAt: string | null;
  schedule: { scheduleId: number; title: string; startAt: string } | null;
  /** 진료 요청 알림(request·chat)일 때 */
  requestId: number | null;
  /** 예약 알림(appointment)일 때 */
  appointmentId: number | null;
}

export interface NotificationPage extends Page<AppNotification> {
  /** 전체 안 읽은 수 (페이지와 무관) */
  unreadCount: number;
}

/** 앱 푸시의 data (서버 notification_service 가 넣는다, 알림 목록과 같은 이름) */
export type PushNotificationData = Pick<AppNotification, 'notificationId' | 'notificationType' | 'requestId' | 'appointmentId'>;

export const NOTIFICATION_PAGE_SIZE = 20;

export const notificationApi = {
  list: (offset: number) =>
    apiRequest<NotificationPage>('/notifications', { query: { offset, limit: NOTIFICATION_PAGE_SIZE } }),
  read: (id: number) => apiRequest<AppNotification>(`/notifications/${id}/read`, { method: 'POST' }),
  readAll: () => apiRequest<{ updatedCount: number; unreadCount: number }>('/notifications/read-all', { method: 'POST' }),
  registerPushToken: (token: string) => apiRequest<null>('/notifications/push-token', { method: 'PUT', body: { token } }),
  deletePushToken: (token: string) => apiRequest<null>('/notifications/push-token', { method: 'DELETE', body: { token } }),
};
