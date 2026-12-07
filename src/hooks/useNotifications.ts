import { useInfiniteQuery, useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';

import { notificationApi, type NotificationPage } from '@/apis/notification.api';

export const NOTIFICATIONS_QUERY_KEY = ['notifications'] as const;

/** 알림 목록 (아래로 내리면 더 불러오기) */
export function useNotifications() {
  return useInfiniteQuery({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    initialPageParam: 0,
    queryFn: ({ pageParam }) => notificationApi.list(pageParam),
    getNextPageParam: (last) => {
      const next = last.offset + last.limit;
      return next < last.totalCount ? next : undefined;
    },
  });
}

/** 모두 읽음: 목록 캐시를 바로 읽음으로 바꾸고 서버 값으로 다시 불러온다 */
export function useReadAllNotifications() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationApi.readAll,
    onSuccess: () => {
      const now = new Date().toISOString();
      queryClient.setQueryData<InfiniteData<NotificationPage>>(NOTIFICATIONS_QUERY_KEY, (data) =>
        data
          ? {
              ...data,
              pages: data.pages.map((p) => ({
                ...p,
                unreadCount: 0,
                items: p.items.map((n) => (n.readAt ? n : { ...n, readAt: now })),
              })),
            }
          : data,
      );
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
  });
}

/** 한 건 읽음: 목록 캐시에 바로 반영 */
export function useReadNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationApi.read,
    onSuccess: (read) => {
      queryClient.setQueryData<InfiniteData<NotificationPage>>(NOTIFICATIONS_QUERY_KEY, (data) =>
        data
          ? {
              ...data,
              pages: data.pages.map((p) => ({
                ...p,
                unreadCount: Math.max(0, p.unreadCount - 1),
                items: p.items.map((n) => (n.notificationId === read.notificationId ? read : n)),
              })),
            }
          : data,
      );
    },
  });
}
