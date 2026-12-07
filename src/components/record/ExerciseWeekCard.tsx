import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { Card } from '@/components/common/ListRow';
import { toDateKey, weekDateKeys } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'] as const;

/** 이번 주(월~일) 운동한 날. exercisedDates = 운동 기록이 있는 날짜(YYYY-MM-DD) */
export default function ExerciseWeekCard({ exercisedDates }: { exercisedDates: string[] }) {
  const today = toDateKey(new Date());
  const days = weekDateKeys(today).map((key, i) => ({ key, label: DAY_LABELS[i], done: exercisedDates.includes(key), isToday: key === today }));
  const doneCount = days.filter((d) => d.done).length;
  return (
    <Card className="gap-3.5 p-4">
      <View className="flex-row items-center justify-between">
        <Text className="font-noto-medium text-15 text-ink">이번 주</Text>
        {doneCount ? <Text className="font-noto text-12 text-ink-sub">{doneCount}일 움직였어요</Text> : null}
      </View>
      <View className="flex-row gap-1">
        {days.map((d) => (
          <View
            key={d.key}
            className="flex-1 items-center gap-2"
            accessible
            accessibilityLabel={d.isToday ? (d.done ? '오늘, 운동함' : '오늘') : d.done ? '운동함' : '기록 없음'}
          >
            <Text className={cn('text-12', d.isToday ? 'font-noto-bold text-primary' : 'font-noto text-ink-sub')}>{d.label}</Text>
            <View className={cn('h-10 w-10 items-center justify-center rounded-full', d.isToday && d.done && 'border-2 border-primary')}>
              <View
                className={cn(
                  'h-8 w-8 items-center justify-center rounded-full',
                  d.done ? 'bg-progress-fill' : d.isToday ? 'border-2 border-primary' : 'border-[1.5px] border-unchecked',
                )}
              >
                {d.done ? <Ionicons name="checkmark" size={16} color={colors['on-primary']} /> : null}
              </View>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}
