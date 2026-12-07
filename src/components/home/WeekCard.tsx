import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

export interface WeekDay {
  key: string;
  label: string;
  date: number;
  /** done: 그날 기록이 있음 / today: 오늘(아직 기록 없음) / upcoming: 기록 없음·지나지 않은 날 */
  status: 'done' | 'today' | 'upcoming';
  isSunday?: boolean;
}

interface WeekCardProps {
  days: WeekDay[];
  /** 모르면(불러오는 중) null */
  daysTogether: number | null;
}

function DayCircle({ day }: { day: WeekDay }) {
  if (day.status === 'done') {
    return (
      <View className="h-[30px] w-[30px] items-center justify-center rounded-full bg-mint">
        <Ionicons name="checkmark" size={18} color={colors['mint-check']} />
      </View>
    );
  }
  return (
    <View className="h-[30px] w-[30px] items-center justify-center rounded-full bg-today">
      {day.status === 'today' && <Text className="font-noto-medium text-12 text-ink-sub">{day.date}</Text>}
    </View>
  );
}

/** "이번 주 함께한 날" 카드 (높이 118) */
export default function WeekCard({ days, daysTogether }: WeekCardProps) {
  return (
    <View className="h-[118px] justify-between rounded-card border border-line bg-surface px-4 pb-3 pt-3.5 ios:shadow-card android:elevation-card">
      <View className="flex-row items-center justify-between">
        <Text className="font-noto-bold text-15 text-ink">이번 주 함께한 날</Text>
        {daysTogether !== null && <Text className="font-noto text-12 text-ink-sub">함께한 지 {daysTogether}일째</Text>}
      </View>

      <View className="flex-row">
        {days.map((day) => {
          const statusLabel = day.status === 'done' ? '완료' : day.status === 'today' ? '오늘' : '';
          return (
            <View
              key={day.key}
              className="flex-1 items-center gap-1.5"
              accessible
              accessibilityLabel={`${day.label}요일 ${day.date}일${statusLabel ? `, ${statusLabel}` : ''}`}
            >
              <Text className={cn('font-noto text-12', day.isSunday ? 'text-accent-blue' : 'text-ink-sub')}>
                {day.label}
              </Text>
              <DayCircle day={day} />
            </View>
          );
        })}
      </View>
    </View>
  );
}
