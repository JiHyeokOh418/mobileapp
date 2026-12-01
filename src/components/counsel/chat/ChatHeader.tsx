import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface ChatHeaderProps {
  title: string;
  statusText: string;
  isActive: boolean;
  onPressBack: () => void;
}

/** 채팅 상단 떠 있는 카드: 뒤로가기 + 제목 + 진행 상태 */
export default function ChatHeader({ title, statusText, isActive, onPressBack }: ChatHeaderProps) {
  return (
    <View className="mx-2 h-[54px] flex-row items-center gap-3 rounded-card-lg bg-chat-cream px-2.5 ios:shadow-card android:elevation-card">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="뒤로가기"
        onPress={onPressBack}
        hitSlop={4}
        className="h-9 w-9 items-center justify-center rounded-full bg-soft-blue active:opacity-70"
      >
        <Ionicons name="chevron-back" size={22} color={colors.primary} />
      </Pressable>

      <View className="flex-1">
        <Text className="font-noto-bold text-17 text-ink">{title}</Text>
        <View className="flex-row items-center gap-1.5">
          <View className={cn('h-2 w-2 rounded-full', isActive ? 'bg-ongoing-dot' : 'bg-unchecked')} />
          <Text className="font-noto text-12 text-ink-sub">{statusText}</Text>
        </View>
      </View>

      {/* TODO: 오른쪽 "⋯" 메뉴 버튼 (시안에 있음, 기능 미정이라 보류) */}
    </View>
  );
}
