import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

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

/** 함께한 날 꽃 도장: 손으로 찍은 느낌이 나도록 요일마다 살짝 다르게 기울인다 (월~일 순서) */
const STAMP_TILTS = [-10, -8, 7, 6, -8, 10, -5];
const STAMP_SIZE = 36;
/** 꽃잎 5장의 중심 좌표 (viewBox 36 기준, 가운데에서 8.6 떨어진 곳) */
const PETALS = Array.from({ length: 5 }, (_, i) => {
  const angle = ((-90 + 72 * i) * Math.PI) / 180;
  return { key: `petal-${i}`, cx: 18 + 8.6 * Math.cos(angle), cy: 18 + 8.6 * Math.sin(angle) };
});

/** 기록한 날 = 노란 꽃 도장 / 그 밖 = 연회색 꽃 자리 (오늘은 요일 글자를 파랑 굵게) */
function DayCheck({ day, index }: { day: WeekDay; index: number }) {
  const done = day.status === 'done';
  const petal = done ? colors['week-stamp'] : colors['week-stamp-off'];
  return (
    <View style={{ transform: [{ rotate: `${done ? (STAMP_TILTS[index] ?? 0) : 0}deg` }] }}>
      <Svg width={STAMP_SIZE} height={STAMP_SIZE} viewBox="0 0 36 36">
        {PETALS.map((p) => (
          <Circle key={p.key} cx={p.cx} cy={p.cy} r={7} fill={petal} />
        ))}
        <Circle cx={18} cy={18} r={8} fill={petal} />
        <Circle cx={18} cy={18} r={3.6} fill={done ? colors.surface : colors.app} />
      </Svg>
    </View>
  );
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
        {days.map((day, index) => {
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
              <DayCheck day={day} index={index} />
            </View>
          );
        })}
      </View>
    </View>
  );
}
