import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import Emoji from '@/components/common/Emoji';
import { GrayTag } from '@/components/common/ListRow';
import SessionTypePill, { getSessionTypeLabel } from '@/components/counsel/SessionTypePill';
import { colors } from '@/theme';

export interface CounselHistoryItem {
  id: number;
  dateLabel: string;
  preview: string;
  /** 서버 session_type: 날짜 옆 시간대 pill */
  sessionType: string;
  /** 끝까지 마치지 못한 상담: pill 오른쪽에 "중간 종료" 태그 */
  stoppedEarly: boolean;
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
            accessibilityLabel={`${item.dateLabel} ${getSessionTypeLabel(item.sessionType) ?? ''} 상담 기록, ${item.preview}${item.stoppedEarly ? ', 중간 종료' : ''}`}
            onPress={() => onPressItem?.(item.id)}
            className="h-[72px] flex-row items-center rounded-card border border-line bg-surface px-4 active:opacity-85"
          >
            <View className="h-11 w-11 items-center justify-center">
              <Emoji name="speech_balloon_blue" size={32} />
            </View>
            <View className="ml-3 mr-2 flex-1">
              <View className="flex-row items-center gap-1">
                <Text className="mr-0.5 shrink font-noto-bold text-15 text-ink" numberOfLines={1}>
                  {item.dateLabel}
                </Text>
                <SessionTypePill sessionType={item.sessionType} />
                {item.stoppedEarly && <GrayTag label="중간 종료" />}
              </View>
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
