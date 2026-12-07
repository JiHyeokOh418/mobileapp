import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import type { RecordMenu, RecordMenuTone } from '@/constants/record';
import { colors } from '@/theme';

const TONE: Record<RecordMenuTone, { border: string; iconBg: string; iconColor: string }> = {
  blue: { border: 'border-line-blue', iconBg: 'bg-soft-blue', iconColor: colors.primary },
  mint: { border: 'border-line-mint', iconBg: 'bg-soft-mint', iconColor: colors['accent-mint'] },
};

interface RecordMenuCardProps {
  menu: RecordMenu;
  onPress: () => void;
}

/**
 * 기록 메뉴 카드 (높이 240 = 보더 1 + 헤더 72 + 배너 166 + 보더 1)
 * 그림자는 바깥 View, 모서리 클리핑(overflow-hidden)은 안쪽 View 에 둔다 (iOS 에서 overflow-hidden 이 그림자를 자르기 때문)
 */
export default function RecordMenuCard({ menu, onPress }: RecordMenuCardProps) {
  const tone = TONE[menu.tone];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${menu.title}, ${menu.description}`}
      onPress={onPress}
      className="rounded-card-lg bg-surface active:opacity-90 ios:shadow-card android:elevation-card"
    >
      <View className={cn('overflow-hidden rounded-card-lg border bg-surface', tone.border)}>
        <View className="h-[72px] flex-row items-center px-4">
          <View className={cn('h-11 w-11 items-center justify-center rounded-full', tone.iconBg)}>
            <Ionicons name={menu.icon} size={22} color={tone.iconColor} />
          </View>
          <View className="ml-3 mr-2 flex-1">
            <Text className="font-noto-bold text-18 text-ink">{menu.title}</Text>
            <Text className="font-noto text-13 text-ink-sub" numberOfLines={1}>
              {menu.description}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.chevron} />
        </View>

        <Image source={menu.banner} resizeMode="cover" className="h-[166px] w-full" accessibilityIgnoresInvertColors />
      </View>
    </Pressable>
  );
}
