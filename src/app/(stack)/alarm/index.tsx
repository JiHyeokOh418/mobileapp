import { router, type Href } from 'expo-router';
import { Fragment, useMemo } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { AppNotification, NotificationType } from '@/apis/notification.api';
import { TextButton } from '@/components/common/Buttons';
import { Card, IconTile, type IconName } from '@/components/common/ListRow';
import { EmptyView, ErrorView, LoadingView } from '@/components/common/StateView';
import TitleBar from '@/components/layout/TitleBar';
import { useNotifications, useReadAllNotifications, useReadNotification } from '@/hooks/useNotifications';
import { goBack } from '@/lib/navigation';
import { isSameDay, formatMeridiemTime } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

const ICONS: Record<NotificationType, IconName> = {
  schedule: 'calendar-outline',
  notice: 'megaphone-outline',
  request: 'medkit-outline',
  appointment: 'calendar-number-outline',
  chat: 'chatbubble-outline',
  system: 'notifications-outline',
};

/** 누르면 갈 곳 (대상 id 가 없는 진료 알림은 연락 대기 화면으로) */
function targetOf(n: AppNotification): Href | null {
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

const yesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d;
};

function groupLabel(iso: string) {
  if (isSameDay(iso, new Date())) return '오늘';
  if (isSameDay(iso, yesterday())) return '어제';
  return '이전';
}

function timeLabel(iso: string) {
  const d = new Date(iso);
  return groupLabel(iso) === '이전' ? `${d.getMonth() + 1}월 ${d.getDate()}일` : formatMeridiemTime(iso);
}

function NotificationRow({ item, onPress }: { item: AppNotification; onPress: () => void }) {
  const unread = item.readAt == null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${unread ? '안 읽은 알림, ' : ''}${item.title}, ${item.content ?? ''}`}
      onPress={onPress}
      className={cn('flex-row gap-3 px-4 py-3.5 active:opacity-70', unread && 'bg-selected/60')}
    >
      {unread && <View className="absolute left-4 top-3 z-10 h-2 w-2 rounded-full bg-noti-dot" />}
      <View className={unread ? undefined : 'opacity-70'}>
        <IconTile icon={ICONS[item.notificationType] ?? 'notifications-outline'} />
      </View>
      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <Text className={cn('flex-1 font-noto-medium text-15', unread ? 'text-ink' : 'text-ink-sub')} numberOfLines={1}>
            {item.title}
          </Text>
          <Text className="font-noto text-12 text-ink-muted">{timeLabel(item.createdAt)}</Text>
        </View>
        {item.content ? (
          <Text className="mt-0.5 font-noto text-12 text-ink-muted" numberOfLines={1}>
            {item.content}
          </Text>
        ) : null}
        {item.schedule ? (
          <View className="mt-1.5 self-start rounded-full bg-today px-2.5 py-1">
            <Text className="font-noto text-11 text-ink-sub">
              {item.schedule.title} · {`${new Date(item.schedule.startAt).getMonth() + 1}월 ${new Date(item.schedule.startAt).getDate()}일 ${formatMeridiemTime(item.schedule.startAt)}`}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

// 화면-18 알림 목록 (S5)
export default function Notifications() {
  const insets = useSafeAreaInsets();
  const query = useNotifications();
  const read = useReadNotification();
  const readAll = useReadAllNotifications();
  const unreadCount = query.data?.pages[0]?.unreadCount ?? 0;

  const groups = useMemo(() => {
    const out: { label: string; items: AppNotification[] }[] = [];
    for (const n of query.data?.pages.flatMap((p) => p.items) ?? []) {
      const label = groupLabel(n.createdAt);
      const last = out[out.length - 1];
      if (last?.label === label) last.items.push(n);
      else out.push({ label, items: [n] });
    }
    return out;
  }, [query.data]);

  const open = (n: AppNotification) => {
    if (n.readAt == null) read.mutate(n.notificationId);
    const target = targetOf(n);
    if (target) router.push(target);
  };

  return (
    <View className="flex-1 bg-app">
      <View className="px-4" style={{ paddingTop: insets.top + layout.screenPaddingTop }}>
        <TitleBar
          title="알림"
          onPressBack={() => goBack('/home')}
          right={
            <TextButton
              label="모두 읽음"
              onPress={() => readAll.mutate()}
              disabled={unreadCount === 0 || readAll.isPending}
            />
          }
        />
      </View>
      {query.isPending ? (
        <LoadingView />
      ) : query.isError ? (
        <ErrorView onRetry={() => query.refetch()} />
      ) : (
        <FlatList
          data={groups}
          keyExtractor={(g) => g.label}
          contentContainerClassName="grow px-4"
          contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
          renderItem={({ item: group }) => (
            <View>
              <Text className="mb-2 mt-4 font-noto text-12 text-ink-muted">{group.label}</Text>
              <Card className="overflow-hidden">
                {group.items.map((n, i) => (
                  <Fragment key={n.notificationId}>
                    {i > 0 && <View className="mx-4 h-px bg-line" />}
                    <NotificationRow item={n} onPress={() => open(n)} />
                  </Fragment>
                ))}
              </Card>
            </View>
          )}
          ListEmptyComponent={<EmptyView message="새 알림이 없어요" />}
          onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
          onEndReachedThreshold={0.4}
          ListFooterComponent={query.isFetchingNextPage ? <ActivityIndicator className="py-4" color={colors.primary} /> : undefined}
        />
      )}
    </View>
  );
}
