import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { Card } from '@/components/common/ListRow';
import { summarizeExercises, type ExerciseRecord } from '@/lib/exercise';
import { formatDuration } from '@/lib/time';
import { colors } from '@/theme';

/** 오늘 운동 카드: "2번 · 45분" + 종류 / 없으면 기록하기 */
export default function ExerciseTodayCard({ records, onAdd }: { records: ExerciseRecord[]; onAdd: () => void }) {
  const { count, minutes, types } = summarizeExercises(records);
  if (!count)
    return (
      <Card className="items-start gap-3 p-4">
        <Text className="font-noto text-12 text-ink-sub">오늘 운동</Text>
        <Text className="font-noto-medium text-15 text-ink">오늘 몸을 조금 움직여 볼까요?</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="기록하기"
          onPress={onAdd}
          className="h-9 items-center justify-center rounded-full bg-primary px-4 active:opacity-80"
        >
          <Text className="font-noto-bold text-14 text-on-primary">기록하기</Text>
        </Pressable>
      </Card>
    );
  return (
    <Card className="flex-row items-center gap-3 p-4">
      <View className="flex-1 gap-1">
        <Text className="font-noto text-12 text-ink-sub">오늘 운동</Text>
        <Text className="font-noto-bold text-20 text-ink">{minutes != null ? `${count}번 · ${formatDuration(minutes)}` : `${count}번`}</Text>
        <Text className="font-noto text-12 text-ink-sub" numberOfLines={1}>
          {types.join(' · ')}
        </Text>
      </View>
      <View className="h-[52px] w-[52px] items-center justify-center rounded-full bg-mint-bg">
        <MaterialCommunityIcons name="dumbbell" size={24} color={colors['mint-check']} />
      </View>
    </Card>
  );
}
