import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import type { AppNotification } from '@/apis/notification.api';
import { formatNotificationTime, NOTIFICATION_ICON } from '@/components/notification/notificationView';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface NotificationRowProps {
  notification: AppNotification;
  onPress: (notification: AppNotification) => void;
  /** 위 줄과의 구분선 (묶음의 첫 줄이 아니면 true) */
  showDivider?: boolean;
}

/** 알림 1줄: 안 읽음 점 + 종류 아이콘 + 제목·내용·시각. 안 읽은 줄은 옅은 파랑 배경 */
export default function NotificationRow({ notification, onPress, showDivider = false }: NotificationRowProps) {
  const unread = notification.readAt === null;
  const icon = NOTIFICATION_ICON[notification.notificationType] ?? NOTIFICATION_ICON.system;
  const time = formatNotificationTime(notification.createdAt);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${unread ? '안 읽은 알림, ' : ''}${notification.title}${notification.content ? `, ${notification.content}` : ''}, ${time}`}
      onPress={() => onPress(notification)}
      className={cn('flex-row gap-3.5 px-4 py-4 active:opacity-70', unread && 'bg-noti-unread')}
    >
      {showDivider && <View className="absolute left-4 right-4 top-0 h-px bg-line" />}
      {unread && <View className="absolute left-[6px] top-[34px] h-1.5 w-1.5 rounded-full bg-noti-dot" />}
      <View className={cn('h-11 w-11 items-center justify-center rounded-2xl', icon.bgClassName)}>
        <Ionicons name={icon.icon} size={22} color={colors[icon.color]} />
      </View>
      <View className="flex-1 gap-1">
        <Text className="font-noto-bold text-15 text-ink" numberOfLines={1}>
          {notification.title}
        </Text>
        {notification.content && (
          <Text className="font-noto text-13 text-ink-sub" numberOfLines={2}>
            {notification.content}
          </Text>
        )}
        <Text className="font-noto text-11 text-ink-muted">{time}</Text>
      </View>
    </Pressable>
  );
}
