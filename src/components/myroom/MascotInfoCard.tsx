import { Text, View } from 'react-native';

import { getNextStageLabel, getStageLabel } from '@/components/character/characterAssets';
import type { CharacterProfile } from '@/components/character/characterProfile';

interface MascotInfoCardProps {
  mascot: CharacterProfile;
}

/** 마음이 정보 카드 (너비 248): 이름 + 레벨/단계 칩, 다음 단계 진행바 */
export default function MascotInfoCard({ mascot }: MascotInfoCardProps) {
  const nextStageLabel = getNextStageLabel(mascot.level);
  // 최고 단계면 진행바를 가득 채운다
  const progress = nextStageLabel ? Math.min(Math.max(mascot.progress, 0), 100) : 100;
  const progressText = nextStageLabel ? `${nextStageLabel}까지 ${progress}%` : '최고 단계';

  return (
    <View className="w-[248px] rounded-card bg-surface px-3.5 py-3 ios:shadow-card android:elevation-card">
      <View className="flex-row items-center gap-1.5">
        <Text className="mr-0.5 font-noto-bold text-16 text-ink">{mascot.name}</Text>
        <View className="h-[22px] justify-center rounded-full border border-level-line bg-level-bg px-2">
          <Text className="font-noto-bold text-11 text-level-text">Lv.{mascot.level}</Text>
        </View>
        <View className="h-[22px] justify-center rounded-full border border-primary bg-soft-blue px-2">
          <Text className="font-noto-bold text-11 text-accent-blue">{getStageLabel(mascot.level)}</Text>
        </View>
      </View>

      <View
        className="mt-2 flex-row items-center gap-2"
        accessible
        accessibilityLabel={progressText}
      >
        <View className="h-2 flex-1 overflow-hidden rounded-full bg-progress-track">
          {/* 진행률은 데이터에 따라 달라지므로 style 로 전달 */}
          <View className="h-full rounded-full bg-progress-fill" style={{ width: `${progress}%` }} />
        </View>
        <Text className="font-noto text-11 text-ink-sub">{progressText}</Text>
      </View>
    </View>
  );
}
