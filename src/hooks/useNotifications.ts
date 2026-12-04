import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useCallback } from 'react';

import { notificationApi, type AppNotification, type NotificationPage } from '@/apis/notification.api';

export const NOTIFICATIONS_QUERY_KEY = ['notifications'] as const;

/**
 * 알림 목록 + 안 읽은 개수 (GET /notifications, 최신 100건).
 * 홈의 종 표시·팝오버와 알림 목록 화면이 같은 캐시를 쓴다.
 */
export function useNotifications() {
  return useQuery({ queryKey: NOTIFICATIONS_QUERY_KEY, queryFn: () => notificationApi.getNotifications() });
}

/** 캐시에서 알림들을 읽음으로 바꾸고 안 읽은 개수를 줄인다 */
function markReadInCache(prev: NotificationPage | undefined, ids: Set<number>, readAt: string): NotificationPage | undefined {
  if (!prev?.items) return prev;
  let changed = 0;
  const items = prev.items.map((n) => {
    if (!ids.has(n.notificationId) || n.readAt !== null) return n;
    changed += 1;
    return { ...n, readAt };
  });
  return { ...prev, items, unreadCount: Math.max(0, prev.unreadCount - changed) };
}

/**
 * 알림 1건 읽음 처리 (POST /notifications/{id}/read).
 * 누르는 즉시 읽음으로 보이게 캐시를 먼저 바꾸고, 실패하면 되돌린다.
 */
export function useReadNotificationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: number) => notificationApi.readNotification(notificationId),
    onMutate: async (notificationId) => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      const previous = queryClient.getQueryData<NotificationPage>(NOTIFICATIONS_QUERY_KEY);
      queryClient.setQueryData<NotificationPage>(NOTIFICATIONS_QUERY_KEY, (prev) =>
        markReadInCache(prev, new Set([notificationId]), new Date().toISOString()),
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      queryClient.setQueryData(NOTIFICATIONS_QUERY_KEY, context?.previous);
    },
    onSuccess: (result: AppNotification) => {
      queryClient.setQueryData<NotificationPage>(NOTIFICATIONS_QUERY_KEY, (prev) =>
        prev?.items
          ? { ...prev, items: prev.items.map((n) => (n.notificationId === result.notificationId ? result : n)) }
          : prev,
      );
    },
  });
}

/**
 * 알림을 눌렀을 때: 안 읽었으면 읽음 처리하고, 일정이 연결돼 있으면 일정 화면으로 간다.
 * (다른 종류는 이동할 화면이 아직 없어 읽음 처리만 한다)
 */
export function useOpenNotification() {
  const { mutate: read } = useReadNotificationMutation();

  return useCallback(
    (notification: AppNotification) => {
      if (notification.readAt === null) read(notification.notificationId);
      if (notification.schedule) router.push('/schedule');
    },
    [read],
  );
}

/**
 * 모두 읽음. 서버에 한 번에 읽음 처리하는 API 가 없어서 안 읽은 알림을 하나씩 읽음 처리한다.
 * 캐시를 먼저 바꾸고, 끝나면(일부 실패 포함) 목록을 다시 불러와 서버 값과 맞춘다.
 */
export function useReadAllNotificationsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationIds: number[]) => {
      const results = await Promise.allSettled(notificationIds.map((id) => notificationApi.readNotification(id)));
      const failed = results.filter((r) => r.status === 'rejected').length;
      if (failed > 0) throw new Error(`${failed}건을 읽음 처리하지 못했어요`);
    },
    onMutate: async (notificationIds) => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      queryClient.setQueryData<NotificationPage>(NOTIFICATIONS_QUERY_KEY, (prev) =>
        markReadInCache(prev, new Set(notificationIds), new Date().toISOString()),
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
  });
}
