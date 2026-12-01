import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { colors } from '@/theme';

interface PointSummaryProps {
  todayPoints: number;
  onPressMyPoints?: () => void;
}

/** 오늘 모은 포인트 요약 줄 (높이 20) */
export default function PointSummary({ todayPoints, onPressMyPoints }: PointSummaryProps) {
  return (
    <View className="h-5 flex-row items-center gap-2">
      <Text className="font-noto text-12 text-ink-sub">오늘 {todayPoints}P를 모았어요</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="내 포인트 보기"
        onPress={onPressMyPoints}
        hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
        className="flex-row items-center gap-0.5"
      >
        <Text className="font-noto-bold text-12 text-accent-blue">내 포인트</Text>
        <Ionicons name="chevron-forward" size={13} color={colors['accent-blue']} />
      </Pressable>
    </View>
  );
}
