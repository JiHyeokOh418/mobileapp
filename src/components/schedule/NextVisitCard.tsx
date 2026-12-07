import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import type { CalendarSchedule } from '@/apis/calendar.api';
import { useScheduleAppointment } from '@/components/schedule/ScheduleRow';
import { formatDateTime } from '@/lib/time';
import { colors } from '@/theme';

/** 다음 진료 카드: "다음 진료 · 12월 15일 (화) 오후 2:00" + 병원 이름 */
export default function NextVisitCard({ schedule, onPress }: { schedule: CalendarSchedule; onPress: () => void }) {
  const hospital = useScheduleAppointment(schedule)?.hospital.name;
  const title = `다음 진료 · ${formatDateTime(schedule.startAt)}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hospital ? `${title}, ${hospital}` : title}
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-card border border-line bg-surface p-4 active:opacity-70"
    >
      <View className="h-10 w-10 items-center justify-center rounded-item bg-hospital-bg">
        <MaterialCommunityIcons name="calendar-check-outline" size={20} color={colors.hospital} />
      </View>
      <View className="flex-1">
        <Text className="font-noto-medium text-15 text-ink" numberOfLines={1}>
          {title}
        </Text>
        {hospital ? (
          <Text className="mt-0.5 font-noto text-12 text-ink-sub" numberOfLines={1}>
            {hospital}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors['ink-muted']} />
    </Pressable>
  );
}
