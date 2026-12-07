import { Text, View } from 'react-native';

import { cn } from '@/lib/utils';

/** 알약 태그: 병원 일정(주황) / 내 일정(회색) */
export default function ScheduleTag({ hospital }: { hospital: boolean }) {
  return (
    <View className={cn('rounded-full px-2 py-[3px]', hospital ? 'bg-hospital-bg' : 'bg-today')}>
      <Text className={cn('font-noto-medium text-12', hospital ? 'text-hospital' : 'text-ink-sub')}>
        {hospital ? '병원 일정' : '내 일정'}
      </Text>
    </View>
  );
}
