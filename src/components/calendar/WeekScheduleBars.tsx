import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import type { CalendarSchedule } from '@/apis/calendar.api';
import { layoutWeekBars } from '@/lib/calendarBars';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

/** 병원에서 잡은 일정 (정기 상담·진료 예약·검사) → 주황 띠지 + 병원 아이콘 */
const HOSPITAL_TYPES = new Set<CalendarSchedule['scheduleType']>(['counseling', 'appointment', 'exam']);

/** 띠지 첫 줄 위치: 칸 위 여백(6) + 날짜 숫자(24) + 간격(2) */
const BAR_TOP = 32;
/** 띠지 한 줄 = 높이 17 + 간격 2 */
const BAR_STEP = 19;
const BAR_HEIGHT = 17;
/** 칸 아래 마음 날씨 아이콘 자리 */
const WEATHER_SPACE = 30;

const colPercent = (col: number) => `${(col / 7) * 100}%` as const;

interface WeekScheduleBarsProps {
  /** 한 주 7칸의 날짜 키 (달 밖은 null) */
  week: (string | null)[];
  /** 이번 달 일정 (useMonthSchedules) */
  schedules: CalendarSchedule[];
  /** 한 줄(주) 높이: 이 높이에 맞춰 띠지 줄 수를 정한다 */
  rowHeight: number;
}

/**
 * 한 주 위에 겹쳐 그리는 일정 띠지.
 * 터치는 아래 날짜 칸으로 통과시킨다(pointerEvents="none") → 띠지를 눌러도 그날 상세에서 전체 제목을 본다.
 */
export default function WeekScheduleBars({ week, schedules, rowHeight }: WeekScheduleBarsProps) {
  // 날씨 아이콘 자리를 남기고 들어가는 만큼만 줄을 쓴다 (보통 2줄)
  const maxLanes = Math.max(1, Math.floor((rowHeight - BAR_TOP - WEATHER_SPACE) / BAR_STEP));
  const { bars, hidden } = layoutWeekBars(week, schedules, maxLanes);

  return (
    <View pointerEvents="none" className="absolute inset-y-0 left-1 right-1">
      {bars.map(({ schedule, startCol, span, lane }) => {
        const isHospital = HOSPITAL_TYPES.has(schedule.scheduleType);
        return (
          <View
            key={schedule.scheduleId}
            className="absolute px-0.5"
            style={{ top: BAR_TOP + lane * BAR_STEP, height: BAR_HEIGHT, left: colPercent(startCol), width: colPercent(span) }}
          >
            <View className={cn('h-full flex-row items-center gap-0.5 rounded px-1', isHospital ? 'bg-hospital-bg' : 'bg-bar-personal')}>
              {isHospital && <MaterialCommunityIcons name="hospital-box" size={11} color={colors.hospital} />}
              <Text
                numberOfLines={1}
                className={cn('flex-1 font-noto-medium text-11', isHospital ? 'text-hospital-text' : 'text-bar-personal-text')}
              >
                {schedule.title}
              </Text>
            </View>
          </View>
        );
      })}

      {hidden.map((count, col) =>
        count > 0 ? (
          <Text
            key={col}
            className="absolute text-center font-noto-bold text-10 text-ink-muted"
            style={{ top: BAR_TOP + maxLanes * BAR_STEP, left: colPercent(col), width: colPercent(1) }}
          >
            +{count}
          </Text>
        ) : null,
      )}
    </View>
  );
}
