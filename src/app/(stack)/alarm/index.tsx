import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import RoundIconButton from '@/components/layout/RoundIconButton';
import ScreenContainer from '@/components/layout/ScreenContainer';
import CategoryChips from '@/components/notification/CategoryChips';
import NotificationRow from '@/components/notification/NotificationRow';
import {
  groupNotifications,
  matchesCategory,
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_KEEP_DAYS,
  type NotificationCategory,
} from '@/components/notification/notificationView';
import { useNotifications, useOpenNotification, useReadAllNotificationsMutation } from '@/hooks/useNotifications';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

// 화면-18 알림 목록
export default function AlarmScreen() {
  const notificationsQuery = useNotifications();
  const readAllMutation = useReadAllNotificationsMutation();
  const openNotification = useOpenNotification();
  const [category, setCategory] = useState<NotificationCategory>('all');

  // 홈 팝오버에서 본 캐시가 남아 있어도, 화면에 들어올 때마다 새 알림을 다시 불러온다
  const { refetch } = notificationsQuery;
  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  const items = useMemo(() => notificationsQuery.data?.items ?? [], [notificationsQuery.data]);
  const sections = useMemo(
    () => groupNotifications(items.filter((item) => matchesCategory(item, category))),
    [items, category],
  );
  const unreadIds = items.filter((item) => item.readAt === null).map((item) => item.notificationId);
  const canReadAll = unreadIds.length > 0 && !readAllMutation.isPending;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  const categoryLabel = NOTIFICATION_CATEGORIES.find((c) => c.id === category)?.label ?? '';

  return (
    <ScreenContainer>
      <View className="h-12 flex-row items-center justify-between">
        {/* 제목은 좌우 버튼 폭과 상관없이 화면 가운데 */}
        <Text
          className="absolute inset-x-0 text-center font-noto-bold text-18 text-ink"
          accessibilityRole="header"
          pointerEvents="none"
        >
          알림
        </Text>
        <RoundIconButton icon="chevron-back" accessibilityLabel="뒤로가기" onPress={goBack} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="모두 읽음"
          accessibilityState={{ disabled: !canReadAll }}
          disabled={!canReadAll}
          onPress={() => readAllMutation.mutate(unreadIds)}
          hitSlop={8}
          className="active:opacity-60"
        >
          <Text className={cn('font-noto text-13', canReadAll ? 'text-ink-sub' : 'text-ink-faint')} numberOfLines={1}>
            모두 읽음
          </Text>
        </Pressable>
      </View>

      <View className="mt-4">
        <CategoryChips value={category} onChange={setCategory} />
      </View>

      {readAllMutation.isError && (
        <Text className="mt-3 font-noto text-13 text-danger" accessibilityLiveRegion="polite">
          일부 알림을 읽음 처리하지 못했어요. 다시 시도해 주세요.
        </Text>
      )}

      {notificationsQuery.isPending ? (
        <View className="h-40 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : notificationsQuery.isError ? (
        <View className="h-40 items-center justify-center gap-3">
          <Text className="font-noto text-14 text-ink-sub">알림을 불러오지 못했어요</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void notificationsQuery.refetch()}
            className="h-9 justify-center rounded-full border border-divider bg-surface px-4 active:opacity-70"
          >
            <Text className="font-noto-bold text-13 text-accent-blue">다시 시도</Text>
          </Pressable>
        </View>
      ) : sections.length === 0 ? (
        <View className="h-40 items-center justify-center">
          <Text className="font-noto text-14 text-ink-sub">
            {category === 'all' ? '아직 알림이 없어요' : `아직 ${categoryLabel} 알림이 없어요`}
          </Text>
        </View>
      ) : (
        sections.map((section) => (
          <View key={section.title} className="mt-6">
            <Text className="mb-2.5 font-noto-bold text-15 text-ink" accessibilityRole="header">
              {section.title}
            </Text>
            <View className="overflow-hidden rounded-card-lg bg-surface">
              {section.items.map((item, index) => (
                <NotificationRow
                  key={item.notificationId}
                  notification={item}
                  onPress={openNotification}
                  showDivider={index > 0}
                />
              ))}
            </View>
          </View>
        ))
      )}

      <View className="min-h-6 flex-1" />
      <Text className="mt-6 text-center font-noto text-12 text-ink-faint">
        {NOTIFICATION_KEEP_DAYS}일이 지난 알림은 자동으로 정리돼요
      </Text>
    </ScreenContainer>
  );
}
