import { Text, View } from 'react-native';

import BackButton from '@/components/layout/BackButton';
import { cn } from '@/lib/utils';

interface ChatHeaderProps {
  title: string;
  statusText: string;
  isActive: boolean;
  onPressBack: () => void;
}

/**
 * 채팅 상단 줄 (높이 48): 공통 뒤로가기 + 떠 있는 카드(제목 + 진행 상태).
 * 뒤로가기는 다른 화면과 같은 자리(왼쪽 16)·모양이 되도록 카드 밖에 둔다
 */
export default function ChatHeader({ title, statusText, isActive, onPressBack }: ChatHeaderProps) {
  return (
    <View className="mx-4 h-12 flex-row items-center gap-2">
      <BackButton onPress={onPressBack} />

      <View className="h-12 flex-1 justify-center rounded-card-lg bg-chat-cream px-3.5 ios:shadow-card android:elevation-card">
        <Text className="font-noto-bold text-15 text-ink" numberOfLines={1}>
          {title}
        </Text>
        <View className="flex-row items-center gap-1.5">
          <View className={cn('h-2 w-2 rounded-full', isActive ? 'bg-ongoing-dot' : 'bg-unchecked')} />
          <Text className="font-noto text-12 text-ink-sub">{statusText}</Text>
        </View>
      </View>

      {/* TODO: 오른쪽 "⋯" 메뉴 버튼 (시안에 있음, 기능 미정이라 보류) */}
    </View>
  );
}
