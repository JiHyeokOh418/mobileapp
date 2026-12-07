import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import type { CareTaskItem } from '@/apis/careTask.api';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface CareListProps {
  items: CareTaskItem[];
  onPressViewAll?: () => void;
}

/**
 * "오늘의 작은 돌봄" 섹션 헤더(높이 40) + 리스트(항목 52, 간격 8).
 * 완료 여부는 서버(GET /care-tasks/today)의 isCompleted 를 그대로 보여주기만 한다 (눌러서 바꾸지 않음).
 */
export default function CareList({ items, onPressViewAll }: CareListProps) {
  return (
    <View>
      <View className="h-10 flex-row items-center justify-between">
        <View>
          <Text className="font-noto-bold text-17 text-ink">오늘의 작은 돌봄</Text>
          <Text className="font-noto text-12 text-ink-sub">하나만 해도 충분해요</Text>
        </View>
        {onPressViewAll && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="오늘의 작은 돌봄 전체 보기"
            onPress={onPressViewAll}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            className="h-10 flex-row items-center gap-0.5"
          >
            <Text className="font-noto-medium text-12 text-ink">전체 보기</Text>
            <Ionicons name="chevron-forward" size={14} color={colors.ink} />
          </Pressable>
        )}
      </View>

      {/* 일일목표 5개 남짓의 짧은 목록이라 ScrollView 안에서 map 으로 렌더링 (FlatList 중첩 경고 방지) */}
      <View className="mt-3 gap-2">
        {items.map((item) => {
          const done = item.isCompleted;
          return (
            <View
              key={item.missionId}
              accessible
              accessibilityLabel={`${item.name}, ${item.rewardPoint}포인트, ${done ? '완료' : '미완료'}`}
              className={cn(
                'h-[52px] flex-row items-center rounded-item border-[1.5px] bg-surface px-4',
                done ? 'border-done' : 'border-line ios:shadow-card android:elevation-card',
              )}
            >
              <View
                className={cn(
                  'h-6 w-6 items-center justify-center rounded-full',
                  done ? 'bg-done' : 'border-[1.5px] border-unchecked',
                )}
              >
                <Ionicons name="checkmark" size={15} color={done ? colors['on-primary'] : colors.unchecked} />
              </View>
              <Text className="ml-3 flex-1 font-noto-medium text-15 text-ink" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className={cn('font-noto-bold text-13', done ? 'text-accent-green' : 'text-accent-blue')}>
                +{item.rewardPoint}P
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
