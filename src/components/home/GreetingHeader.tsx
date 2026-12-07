import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';

import { colors } from '@/theme';

interface GreetingHeaderProps {
  /** 모르면(불러오는 중·미설정) null */
  nickname: string | null;
  hasUnreadNotification: boolean;
  onPressProfile?: () => void;
  onPressNotification?: () => void;
  /** 메뉴 위젯(바로가기) 열기 */
  onPressMenu?: () => void;
}

interface CircleButtonProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  accessibilityLabel: string;
  showDot?: boolean;
  onPress?: () => void;
}

function CircleButton({ icon, accessibilityLabel, showDot = false, onPress }: CircleButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full bg-surface active:opacity-70 ios:shadow-card android:elevation-card"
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
  onPressProfile,
  onPressNotification,
  onPressMenu,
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
          {nickname ? `안녕하세요, ${nickname}님` : '안녕하세요'}
        </Text>
        <Text className="mt-0.5 font-noto text-12 text-ink-sub">오늘도 와줘서 반가워요</Text>
      </View>
      <View className="flex-row gap-2">
        <CircleButton
          icon="notifications-outline"
          accessibilityLabel={hasUnreadNotification ? '알림, 새 알림 있음' : '알림'}
          showDot={hasUnreadNotification}
          onPress={onPressNotification}
        />
        {/* TODO(팀 확인): 피그마의 검색 아이콘을 메뉴 위젯(S12) 바로가기로 바꿈. 진입 위치가 명세·디자인에 없어 임시로 둠 */}
        <CircleButton icon="grid-outline" accessibilityLabel="바로가기" onPress={onPressMenu} />
      </View>
    </View>
  );
}
