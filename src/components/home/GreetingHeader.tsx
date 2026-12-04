import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface GreetingHeaderProps {
  nickname: string;
  hasUnreadNotification: boolean;
  /** 알림 팝오버가 열려 있으면 종 버튼 테두리를 강조한다 */
  isNotificationOpen?: boolean;
  onPressProfile?: () => void;
  onPressNotification?: () => void;
  onPressSearch?: () => void;
}

interface CircleButtonProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  accessibilityLabel: string;
  showDot?: boolean;
  highlighted?: boolean;
  onPress?: () => void;
}

function CircleButton({ icon, accessibilityLabel, showDot = false, highlighted = false, onPress }: CircleButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ expanded: highlighted }}
      onPress={onPress}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full bg-surface active:opacity-70 ios:shadow-card android:elevation-card',
        highlighted && 'border-2 border-primary',
      )}
    >
      <Ionicons name={icon} size={22} color={colors.ink} />
      {showDot && (
        <View className="absolute right-2.5 top-[9px] h-2 w-2 rounded-full border-[1.5px] border-surface bg-noti-dot" />
      )}
    </Pressable>
  );
}

/** 인사 영역 (높이 48) */
export default function GreetingHeader({
  nickname,
  hasUnreadNotification,
  isNotificationOpen = false,
  onPressProfile,
  onPressNotification,
  onPressSearch,
}: GreetingHeaderProps) {
  return (
    <View className="h-12 flex-row items-center">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="마이페이지로 이동"
        onPress={onPressProfile}
        className="h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-placeholder active:opacity-70"
      >
        <Ionicons name="person" size={40} color={colors.unchecked} style={{ marginTop: 7 }} />
      </Pressable>
      <View className="ml-3 flex-1">
        <Text className="font-noto-bold text-20 text-ink" numberOfLines={1}>
          안녕하세요, {nickname}님
        </Text>
        <Text className="mt-0.5 font-noto text-12 text-ink-sub">오늘도 와줘서 반가워요</Text>
      </View>
      <View className="flex-row gap-2">
        <CircleButton
          icon="notifications-outline"
          accessibilityLabel={hasUnreadNotification ? '알림, 새 알림 있음' : '알림'}
          showDot={hasUnreadNotification}
          highlighted={isNotificationOpen}
          onPress={onPressNotification}
        />
        <CircleButton icon="search-outline" accessibilityLabel="검색" onPress={onPressSearch} />
      </View>
    </View>
  );
}
