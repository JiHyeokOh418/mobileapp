import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import type { CareItem } from '@/mocks/home';
import { colors } from '@/theme';

interface CareListProps {
  items: CareItem[];
  completedIds: ReadonlySet<string>;
  onToggle: (id: string) => void;
  onPressViewAll?: () => void;
}

/** "오늘의 작은 돌봄" 섹션 헤더(높이 40) + 리스트(항목 52, 간격 8) */
export default function CareList({ items, completedIds, onToggle, onPressViewAll }: CareListProps) {
  return (
    <View>
      <View className="h-10 flex-row items-center justify-between">
        <View>
          <Text className="font-noto-bold text-17 text-ink">오늘의 작은 돌봄</Text>
          <Text className="font-noto text-12 text-ink-sub">하나만 해도 충분해요</Text>
        </View>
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
      </View>

      {/* 항목이 4개로 고정된 짧은 목록이라 ScrollView 안에서 map 으로 렌더링 (FlatList 중첩 경고 방지) */}
      <View className="mt-3 gap-2">
        {items.map((item) => {
          const done = completedIds.has(item.id);
          return (
            <Pressable
              key={item.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={`${item.label}, ${item.points}포인트`}
              onPress={() => onToggle(item.id)}
              className={cn(
                'h-[52px] flex-row items-center rounded-item border-[1.5px] px-4',
                done
                  ? 'border-primary bg-selected'
                  : 'border-line bg-surface ios:shadow-card android:elevation-card',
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
                {item.label}
              </Text>
              <Text className={cn('font-noto-bold text-13', done ? 'text-accent-green' : 'text-accent-blue')}>
                +{item.points}P
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
