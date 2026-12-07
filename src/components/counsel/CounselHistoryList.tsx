import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { colors } from '@/theme';

export interface CounselHistoryItem {
  id: number;
  dateLabel: string;
  preview: string;
}

interface CounselHistoryListProps {
  items: CounselHistoryItem[];
  onPressItem?: (id: number) => void;
  onPressViewAll?: () => void;
}

/** "이전 상담 기록" 섹션 헤더(높이 24) + 기록 리스트(항목 72, 간격 12) */
export default function CounselHistoryList({ items, onPressItem, onPressViewAll }: CounselHistoryListProps) {
  return (
    <View>
      <View className="h-6 flex-row items-center justify-between">
        <Text className="font-noto-bold text-17 text-ink">이전 상담 기록</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="이전 상담 기록 전체보기"
          onPress={onPressViewAll}
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
          className="flex-row items-center gap-0.5"
        >
          <Text className="font-noto text-12 text-ink-sub">전체보기</Text>
          <Ionicons name="chevron-forward" size={14} color={colors['ink-sub']} />
        </Pressable>
      </View>

      {/* 화면 전체가 함께 스크롤되도록 ScreenContainer(ScrollView) 안에서 map 으로 렌더링 */}
      <View className="mt-3 gap-3">
        {items.length === 0 && <Text className="py-4 text-center font-noto text-13 text-ink-muted">아직 지난 상담이 없어요</Text>}
        {items.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={`${item.dateLabel} 상담 기록, ${item.preview}`}
            onPress={() => onPressItem?.(item.id)}
            className="h-[72px] flex-row items-center rounded-card bg-surface px-4 active:opacity-85 ios:shadow-card android:elevation-card"
          >
            <View className="h-11 w-11 items-center justify-center rounded-full bg-soft-blue">
              <Ionicons name="chatbubble-outline" size={20} color={colors.primary} />
            </View>
            <View className="ml-3 mr-2 flex-1">
              <Text className="font-noto-bold text-15 text-ink">{item.dateLabel}</Text>
              <Text className="font-noto text-13 text-ink-sub" numberOfLines={1} ellipsizeMode="tail">
                {item.preview}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.chevron} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
