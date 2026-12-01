import { Text, View } from 'react-native';

import { cn } from '@/lib/utils';

interface ChatChipProps {
  label: string;
  className?: string;
}

/** 대화 중간의 가운데 알약 라벨 ("오늘 오전 9:12", "현재 대화") */
export default function ChatChip({ label, className }: ChatChipProps) {
  return (
    <View className={cn('h-6 justify-center self-center rounded-full bg-chip px-3', className)}>
      <Text className="font-noto-medium text-12 text-ink-sub">{label}</Text>
    </View>
  );
}
