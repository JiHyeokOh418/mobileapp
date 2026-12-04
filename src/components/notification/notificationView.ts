import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import type { AppNotification, NotificationType } from '@/apis/notification.api';
import type { colors } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** 목록 위 분류 칩 (전체 / 성장 / 돌봄 / 도감) */
export type NotificationCategory = 'all' | 'growth' | 'care' | 'collection';

export const NOTIFICATION_CATEGORIES: { id: NotificationCategory; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'growth', label: '성장' },
  { id: 'care', label: '돌봄' },
  { id: 'collection', label: '도감' },
];

/**
 * 알림 종류 → 분류 칩. 공지(notice)·시스템(system)은 '전체'에만 보인다.
 * - 돌봄: 일정(약·진료 일정 알림), 상담(마음이 안부), 진료 요청·예약
 */
const CATEGORY_OF: Record<NotificationType, Exclude<NotificationCategory, 'all'> | null> = {
  growth: 'growth',
  collection: 'collection',
  schedule: 'care',
  chat: 'care',
  request: 'care',
  appointment: 'care',
  notice: null,
  system: null,
};

export function matchesCategory(notification: AppNotification, category: NotificationCategory): boolean {
  return category === 'all' || CATEGORY_OF[notification.notificationType] === category;
}

/** 종류별 아이콘. NativeWind 는 클래스 이름을 통째로 써야 해서 배경 클래스를 문자열로 둔다 */
export const NOTIFICATION_ICON: Record<
  NotificationType,
  { icon: IconName; color: keyof typeof colors; bgClassName: string }
> = {
  growth: { icon: 'leaf', color: 'noti-growth', bgClassName: 'bg-noti-growth-bg' },
  collection: { icon: 'flower', color: 'noti-collection', bgClassName: 'bg-noti-collection-bg' },
  schedule: { icon: 'medkit', color: 'noti-care', bgClassName: 'bg-noti-care-bg' },
  appointment: { icon: 'calendar', color: 'noti-calendar', bgClassName: 'bg-noti-calendar-bg' },
  request: { icon: 'chatbubble-ellipses', color: 'noti-care', bgClassName: 'bg-noti-care-bg' },
  chat: { icon: 'chatbubble', color: 'noti-chat', bgClassName: 'bg-noti-chat-bg' },
  notice: { icon: 'megaphone', color: 'noti-calendar', bgClassName: 'bg-noti-calendar-bg' },
  system: { icon: 'heart', color: 'noti-calendar', bgClassName: 'bg-noti-calendar-bg' },
};

/** 이 기간이 지난 알림은 목록에서 정리한다 (화면 하단 안내 문구와 같은 값) */
export const NOTIFICATION_KEEP_DAYS = 30;

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

/** 그날 0시 (기기 시간 기준) */
function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** 오늘 0시 기준 며칠 전 날짜인지 (오늘 0, 어제 1 …) */
function daysAgo(createdAt: Date, now: Date): number {
  return Math.round((startOfDay(now) - startOfDay(createdAt)) / DAY);
}

/**
 * 알림 시각 표시.
 * 1분 안 '방금 전' / 1시간 안 'N분 전' / 오늘 '오전 9:00' / 어제 '어제' / 그 전 'N일 전'
 */
export function formatNotificationTime(createdAt: string, now: Date = new Date()): string {
  const date = new Date(createdAt);
  const diff = now.getTime() - date.getTime();
  if (diff < MINUTE) return '방금 전';
  if (diff < 60 * MINUTE) return `${Math.floor(diff / MINUTE)}분 전`;

  const days = daysAgo(date, now);
  if (days <= 0) {
    const hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours < 12 ? '오전' : '오후'} ${hours % 12 === 0 ? 12 : hours % 12}:${minutes}`;
  }
  if (days === 1) return '어제';
  return `${days}일 전`;
}

export interface NotificationSection {
  title: string;
  items: AppNotification[];
}

/**
 * 오늘 / 이번 주(어제~6일 전) / 지난 알림(7일~30일 전)으로 묶는다.
 * 30일이 지난 알림과 빈 묶음은 뺀다. 서버가 최신순으로 주므로 묶음 안 순서는 그대로 둔다.
 */
export function groupNotifications(items: AppNotification[], now: Date = new Date()): NotificationSection[] {
  const sections: NotificationSection[] = [
    { title: '오늘', items: [] },
    { title: '이번 주', items: [] },
    { title: '지난 알림', items: [] },
  ];

  for (const item of items) {
    const days = daysAgo(new Date(item.createdAt), now);
    if (days > NOTIFICATION_KEEP_DAYS) continue;
    sections[days <= 0 ? 0 : days < 7 ? 1 : 2].items.push(item);
  }
  return sections.filter((section) => section.items.length > 0);
}

/** 30일 안의 알림만 (홈 팝오버용) */
export function recentNotifications(items: AppNotification[], now: Date = new Date()): AppNotification[] {
  return items.filter((item) => daysAgo(new Date(item.createdAt), now) <= NOTIFICATION_KEEP_DAYS);
}
