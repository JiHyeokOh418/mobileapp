import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

export interface CareItem {
  id: string;
  title: string;
  /** '+10P · 저녁 약' 처럼 포인트와 설명을 합친 한 줄 */
  desc: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
}

type CareRowVariant = 'todo' | 'done' | 'link';

interface CareRowProps {
  item: CareItem;
  /** todo: '해볼까요' 버튼 / done: '했어요' 표시 / link: 오른쪽 화살표 */
  variant: CareRowVariant;
  onPress?: () => void;
}

/** 05·06 돌봄 카드 한 줄 (높이 73) */
export default function CareRow({ item, variant, onPress }: CareRowProps) {
  const isDone = variant === 'done';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${item.desc}${isDone ? ', 했어요' : ''}`}
      disabled={!onPress}
      onPress={onPress}
      className="h-[73px] flex-row items-center gap-[13px] rounded-tile border border-line bg-surface pl-4 pr-3.5 active:opacity-80"
    >
      <View
        className={cn('h-10 w-10 items-center justify-center rounded-button', isDone ? 'bg-soft-mint' : 'bg-soft-blue')}
      >
        <MaterialCommunityIcons name={item.icon} size={22} color={isDone ? colors['mint-check'] : colors.primary} />
      </View>
      <View className="flex-1 gap-[3px]">
        <Text className="font-noto-medium text-15 text-ink" numberOfLines={1}>
          {item.title}
        </Text>
        {/* 보조 문구는 한 줄 유지 (디자인 기준) */}
        <Text className="font-noto text-12 text-ink-sub" numberOfLines={1}>
          {item.desc}
        </Text>
      </View>
      {variant === 'todo' && (
        <View className="h-7 justify-center rounded-full border-[1.5px] border-primary bg-surface px-3">
          <Text className="font-noto-bold text-13 text-primary">해볼까요</Text>
        </View>
      )}
      {isDone && (
        <View className="h-7 flex-row items-center gap-1.5 rounded-full border-[1.5px] border-mint-check bg-soft-mint px-3.5">
          <Ionicons name="checkmark" size={14} color={colors['accent-green']} />
          <Text className="font-noto-bold text-13 text-accent-green">했어요</Text>
        </View>
      )}
      {variant === 'link' && <Ionicons name="chevron-forward" size={20} color={colors['ink-muted']} />}
    </Pressable>
  );
}
