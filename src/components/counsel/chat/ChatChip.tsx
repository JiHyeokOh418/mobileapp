import { Text, View } from 'react-native';

import { cn } from '@/lib/utils';

interface ChatChipProps {
  label: string;
  className?: string;
  /** 좌우에 구분선 표시 ("현재 대화") */
  withLines?: boolean;
}

/** 대화 중간의 가운데 알약 라벨 ("오늘 오전 9:12", "현재 대화") */
export default function ChatChip({ label, className, withLines = false }: ChatChipProps) {
  const pill = (
    <View className="h-6 justify-center rounded-full bg-chip px-3">
      <Text className="font-noto-medium text-12 text-ink-sub">{label}</Text>
    </View>
  );

  if (!withLines) return <View className={cn('self-center', className)}>{pill}</View>;

  return (
    <View className={cn('flex-row items-center gap-2 self-stretch', className)}>
      <View className="h-px flex-1 bg-divider" />
      {pill}
      <View className="h-px flex-1 bg-divider" />
    </View>
  );
}
