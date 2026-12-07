import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import type { ExerciseRecord } from '@/lib/exercise';
import { formatDuration } from '@/lib/time';
import { colors } from '@/theme';

/** 지난 기록 한 줄: 아령 + 운동 종류 + "30분 · 메모" + › */
export default function ExerciseRow({ record, onPress }: { record: ExerciseRecord; onPress: () => void }) {
  const subtitle = [record.durationMinutes != null && formatDuration(record.durationMinutes), record.memo].filter(Boolean).join(' · ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${record.exerciseType}, ${subtitle}` : record.exerciseType}
      onPress={onPress}
      className="flex-row items-center gap-3 px-4 py-3.5 active:opacity-70"
    >
      <View className="h-10 w-10 items-center justify-center rounded-item bg-selected">
        <MaterialCommunityIcons name="dumbbell" size={20} color={colors.primary} />
      </View>
      <View className="flex-1">
        <Text className="font-noto-medium text-15 text-ink" numberOfLines={1}>
          {record.exerciseType}
        </Text>
        {subtitle ? (
          <Text className="mt-0.5 font-noto text-12 text-ink-sub" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors['ink-muted']} />
    </Pressable>
  );
}
