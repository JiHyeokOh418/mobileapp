/**
 * 알림 mock — notification.api.ts 의 NotificationApi 와 같은 모양으로 응답한다.
 * 화면-18 알림 시안의 6건을 지금 시각 기준으로 만든다. 읽음 처리 결과는 앱이 켜져 있는 동안 유지된다.
 */
import type { AppNotification, NotificationApi } from '@/apis/notification.api';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

/** 지금으로부터 ms 전 (ISO) */
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

/** 오늘 hh:mm (ISO). 아직 그 시각이 안 됐으면 1시간 전 */
const todayAt = (hours: number, minutes: number) => {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.getTime() > Date.now() ? ago(60 * MINUTE) : date.toISOString();
};

let notifications: AppNotification[] = [
  {
    notificationId: 6,
    notificationType: 'growth',
    title: '봉오리가 조금 더 자랐어요',
    content: '어제 나눈 대화 덕분에 새싹이 한 뼘 컸어요',
    createdAt: ago(10 * 1000),
    readAt: null,
    schedule: null,
  },
  {
    notificationId: 5,
    notificationType: 'schedule',
    title: '아침 약 먹을 시간이에요',
    content: '천천히 챙겨도 괜찮아요',
    createdAt: ago(30 * MINUTE),
    readAt: null,
    schedule: { scheduleId: 1, title: '아침 약', startAt: ago(30 * MINUTE) },
  },
  {
    notificationId: 4,
    notificationType: 'chat',
    title: '마음이가 안부를 물어요',
    content: '오늘 하루 이야기를 들려줄래요?',
    createdAt: todayAt(9, 0),
    readAt: todayAt(9, 0),
    schedule: null,
  },
  {
    notificationId: 3,
    notificationType: 'collection',
    title: '도감에 새 꽃이 등록됐어요',
    content: "'물망초' 카드를 열어볼까요?",
    createdAt: ago(1 * DAY),
    readAt: ago(1 * DAY),
    schedule: null,
  },
  {
    notificationId: 2,
    notificationType: 'system',
    title: '이번 주도 함께해줘서 고마워요',
    content: '함께한 지 23일째예요',
    createdAt: ago(2 * DAY),
    readAt: ago(2 * DAY),
    schedule: null,
  },
  {
    notificationId: 1,
    notificationType: 'growth',
    title: '새싹이 돋아났어요',
    content: '작은 변화도 소중해요',
    createdAt: ago(4 * DAY),
    readAt: ago(4 * DAY),
    schedule: null,
  },
];

export const mockNotificationApi: NotificationApi = {
  getNotifications: async (offset = 0, limit = 100) => {
    await delay(200);
    const items = notifications.slice(offset, offset + limit);
    return {
      totalCount: notifications.length,
      totalPages: Math.max(1, Math.ceil(notifications.length / limit)),
      offset,
      limit,
      items,
      unreadCount: notifications.filter((n) => n.readAt === null).length,
    };
  },
  readNotification: async (notificationId) => {
    await delay(150);
    const now = new Date().toISOString();
    notifications = notifications.map((n) =>
      n.notificationId === notificationId && n.readAt === null ? { ...n, readAt: now } : n,
    );
    const found = notifications.find((n) => n.notificationId === notificationId);
    if (!found) throw new Error('알림이 존재하지 않습니다.');
    return found;
  },
};
