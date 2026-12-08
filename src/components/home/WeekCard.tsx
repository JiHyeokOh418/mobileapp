import { Text, View } from 'react-native';

import Emoji from '@/components/common/Emoji';
import { cn } from '@/lib/utils';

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

/** 기록한 날 = 초록 3D 체크 / 그 밖 = 회색 체크 (오늘은 요일 글자를 파랑 굵게) */
function DayCheck({ day }: { day: WeekDay }) {
  return <Emoji name={day.status === 'done' ? 'check_mark_button' : 'check_mark_button_off'} size={28} />;
}

/** "이번 주 함께한 날" 카드 (높이 118) */
export default function WeekCard({ days, daysTogether }: WeekCardProps) {
  return (
    <View className="h-[118px] justify-between rounded-card border border-line bg-surface px-4 pb-3 pt-3.5">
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
              <Text
                className={cn(
                  'text-12',
                  day.status === 'today' ? 'font-noto-bold text-primary' : day.isSunday ? 'font-noto text-accent-blue' : 'font-noto text-ink-sub',
                )}
              >
                {day.label}
              </Text>
              <DayCheck day={day} />
            </View>
          );
        })}
      </View>
    </View>
  );
}
