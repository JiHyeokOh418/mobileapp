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
