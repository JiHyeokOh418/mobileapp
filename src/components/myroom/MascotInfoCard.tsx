import { Text, View } from 'react-native';

import type { RoomMascot } from '@/mocks/myroom';

interface MascotInfoCardProps {
  mascot: RoomMascot;
}

/** 마음이 정보 카드 (너비 248): 이름 + 레벨/단계 칩, 다음 단계 진행바 */
export default function MascotInfoCard({ mascot }: MascotInfoCardProps) {
  const progress = Math.min(Math.max(mascot.progress, 0), 100);

  return (
    <View className="w-[248px] rounded-card bg-surface px-3.5 py-3 ios:shadow-card android:elevation-card">
      <View className="flex-row items-center gap-1.5">
        <Text className="mr-0.5 font-noto-bold text-16 text-ink">{mascot.name}</Text>
        <View className="h-[22px] justify-center rounded-full border border-level-line bg-level-bg px-2">
          <Text className="font-noto-bold text-11 text-level-text">Lv.{mascot.level}</Text>
        </View>
        <View className="h-[22px] justify-center rounded-full border border-primary bg-soft-blue px-2">
          <Text className="font-noto-bold text-11 text-accent-blue">{mascot.stageLabel}</Text>
        </View>
      </View>

      <View
        className="mt-2 flex-row items-center gap-2"
        accessible
        accessibilityLabel={`${mascot.nextStageLabel}까지 ${progress}%`}
      >
        <View className="h-2 flex-1 overflow-hidden rounded-full bg-progress-track">
          {/* 진행률은 데이터에 따라 달라지므로 style 로 전달 */}
          <View className="h-full rounded-full bg-progress-fill" style={{ width: `${progress}%` }} />
        </View>
        <Text className="font-noto text-11 text-ink-sub">
          {mascot.nextStageLabel}까지 {progress}%
        </Text>
      </View>
    </View>
  );
}
