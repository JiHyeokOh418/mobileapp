/**
 * 알림 API (.claude/rule/backend_api.md [notifications], 알림-01).
 * - GET /notifications: 최신순 목록 + 안 읽은 개수 (위기 알림은 서버가 빼고 준다)
 * - POST /notifications/{id}/read: 읽음 처리 (이미 읽었으면 처음 읽은 시각 그대로)
 * - 목록 조회만으로는 읽음 처리되지 않는다. 알림을 열 때 read 를 부른다.
 * EXPO_PUBLIC_USE_MOCK_API 가 'false' 가 아니면 mock(src/mocks/notification.ts)을 쓴다.
 */
import { apiRequest } from '@/apis/client';
import { mockNotificationApi } from '@/mocks/notification';

/**
 * 알림 종류 (NotificationType).
 * growth·collection 은 백엔드에 아직 없다 (성장·도감 알림이 생기면 이 이름으로 받는다). 지금은 mock 만 쓴다.
 */
export type NotificationType =
  | 'schedule'
  | 'notice'
  | 'system'
  | 'request'
  | 'appointment'
  | 'chat'
  | 'growth'
  | 'collection';

/** NotificationScheduleDTO (알림에 연결된 일정) */
export interface NotificationSchedule {
  scheduleId: number;
  title: string;
  /** ISO (KST) */
  startAt: string;
}

/** NotificationResponseDTO */
export interface AppNotification {
  notificationId: number;
  notificationType: NotificationType;
  title: string;
  content: string | null;
  /** ISO (KST) */
  createdAt: string;
  /** null 이면 안 읽음 */
  readAt: string | null;
  schedule: NotificationSchedule | null;
}

/** NotificationPageResponseDTO */
export interface NotificationPage {
  totalCount: number;
  totalPages: number;
  offset: number;
  limit: number;
  items: AppNotification[] | null;
  /** 안 읽은 알림 전체 개수 (페이지와 무관) */
  unreadCount: number;
}

/** 한 번에 받을 최대 개수 (서버 limit 최대 100) */
export const NOTIFICATION_PAGE_LIMIT = 100;

export interface NotificationApi {
  getNotifications: (offset?: number, limit?: number) => Promise<NotificationPage>;
  readNotification: (notificationId: number) => Promise<AppNotification>;
}

const realNotificationApi: NotificationApi = {
  getNotifications: (offset = 0, limit = NOTIFICATION_PAGE_LIMIT) =>
    apiRequest<NotificationPage>('/notifications', { query: { offset, limit } }),
  readNotification: (notificationId) =>
    apiRequest<AppNotification>(`/notifications/${notificationId}/read`, { method: 'POST' }),
};

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';

export const notificationApi: NotificationApi = USE_MOCK ? mockNotificationApi : realNotificationApi;
