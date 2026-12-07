import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import type { CalendarSchedule } from '@/apis/calendar.api';
import ScheduleTag from '@/components/schedule/ScheduleTag';
import { SCHEDULE_TYPE } from '@/components/schedule/scheduleType';
import { useCareAppointment } from '@/hooks/useCareRequest';
import { cn } from '@/lib/utils';
import { formatTimeRange, remindLabel } from '@/lib/time';

/** 진료 예약이면 예약 상세에서 의사·병원 이름을 가져온다 (없으면 null) */
export function useScheduleAppointment(schedule: CalendarSchedule | null) {
  return useCareAppointment(schedule?.appointmentId ?? Number.NaN).data ?? null;
}

/** 일정 한 줄: 종류 아이콘 + 제목 + "오후 2:00 ~ 2:30 · 1일 전 알림" + 태그 */
export default function ScheduleRow({ schedule, onPress }: { schedule: CalendarSchedule; onPress: () => void }) {
  const type = SCHEDULE_TYPE[schedule.scheduleType];
  const appointment = useScheduleAppointment(schedule);
  const title = appointment ? `${schedule.title} · ${appointment.doctor.name} 선생님` : schedule.title;
  const subtitle = [formatTimeRange(schedule.startAt, schedule.endAt), remindLabel(schedule.startAt, schedule.remindAt)]
    .filter(Boolean)
    .join(' · ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${type.label}, ${title}, ${subtitle}`}
      onPress={onPress}
      className="flex-row items-center gap-3 px-4 py-3.5 active:opacity-70"
    >
      <View className={cn('h-10 w-10 items-center justify-center rounded-item', type.tileClass)}>
        <MaterialCommunityIcons name={type.icon} size={20} color={type.iconColor} />
      </View>
      <View className="flex-1">
        <Text className="font-noto-medium text-15 text-ink" numberOfLines={1}>
          {title}
        </Text>
        <Text className="mt-0.5 font-noto text-12 text-ink-sub" numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <ScheduleTag hospital={!schedule.editable} />
    </Pressable>
  );
}
