import { Ionicons } from '@expo/vector-icons';
import { Fragment, type ComponentProps } from 'react';
import { Text, View } from 'react-native';

import type { CalendarSchedule } from '@/apis/calendar.api';
import BottomSheet from '@/components/common/BottomSheet';
import { SecondaryButton } from '@/components/common/Buttons';
import { Card } from '@/components/common/ListRow';
import { useScheduleAppointment } from '@/components/schedule/ScheduleRow';
import ScheduleTag from '@/components/schedule/ScheduleTag';
import { SCHEDULE_TYPE } from '@/components/schedule/scheduleType';
import { formatDate, formatTimeRange, remindLabel } from '@/lib/time';
import { colors } from '@/theme';

function InfoRow({ icon, label, value }: { icon: ComponentProps<typeof Ionicons>['name']; label: string; value: string }) {
  return (
    <View className="flex-row items-center gap-3 px-4 py-3.5" accessible accessibilityLabel={`${label}, ${value}`}>
      <View className="h-10 w-10 items-center justify-center rounded-item bg-selected">
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <View className="flex-1">
        <Text className="font-noto text-12 text-ink-sub">{label}</Text>
        <Text className="mt-0.5 font-noto-medium text-15 text-ink">{value}</Text>
      </View>
    </View>
  );
}

/** 병원 일정 상세 시트 (병원 일정은 환자가 고칠 수 없어 닫기만 있다, 결정-23) */
export default function HospitalScheduleSheet({ schedule, onClose }: { schedule: CalendarSchedule | null; onClose: () => void }) {
  return (
    <BottomSheet visible={schedule != null} onClose={onClose}>
      {schedule ? <Body schedule={schedule} onClose={onClose} /> : null}
    </BottomSheet>
  );
}

function Body({ schedule, onClose }: { schedule: CalendarSchedule; onClose: () => void }) {
  const hospital = useScheduleAppointment(schedule)?.hospital.name;
  const remind = remindLabel(schedule.startAt, schedule.remindAt);
  const rows = [
    { icon: 'time-outline' as const, label: '시각', value: `${formatDate(schedule.startAt)} ${formatTimeRange(schedule.startAt, schedule.endAt)}` },
    hospital ? { icon: 'location-outline' as const, label: '병원', value: hospital } : null,
    remind ? { icon: 'notifications-outline' as const, label: '알림', value: remind } : null,
  ].filter((r) => r != null);

  return (
    <View className="mt-1 gap-5">
      <View className="gap-2 px-1">
        <View className="flex-row items-center gap-1.5">
          <ScheduleTag hospital />
          <Text className="font-noto text-12 text-ink-sub">{SCHEDULE_TYPE[schedule.scheduleType].label}</Text>
        </View>
        <Text className="font-noto-bold text-20 text-ink" accessibilityRole="header">
          {schedule.title}
        </Text>
      </View>
      <Card>
        {rows.map((r, i) => (
          <Fragment key={r.label}>
            {i > 0 && <View className="mx-4 h-px bg-line" />}
            <InfoRow {...r} />
          </Fragment>
        ))}
      </Card>
      {schedule.memo ? (
        <View className="gap-1.5">
          <Text className="px-1 font-noto-medium text-12 text-ink-sub">메모</Text>
          <View className="rounded-card bg-fill px-4 py-3.5">
            <Text className="font-noto text-15 leading-6 text-ink">{schedule.memo}</Text>
          </View>
        </View>
      ) : null}
      <View className="flex-row items-center gap-1.5 px-1">
        <Ionicons name="information-circle-outline" size={16} color={colors['ink-sub']} />
        <Text className="font-noto text-12 text-ink-sub">병원 일정은 병원에서 바꿀 수 있어요</Text>
      </View>
      <SecondaryButton label="닫기" onPress={onClose} />
    </View>
  );
}
