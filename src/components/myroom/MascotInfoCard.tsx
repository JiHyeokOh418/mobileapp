import { Text, View } from 'react-native';

import { getNextStageLabel, getStageLabel } from '@/components/character/characterAssets';
import {
  STAT_LABELS,
  toCleanliness,
  toFullness,
  type CharacterProfile,
} from '@/components/character/characterProfile';
import { cn } from '@/lib/utils';

interface StatGaugeProps {
  label: string;
  /** 0~100, 높을수록 좋은 상태 */
  value: number;
  fillClassName: string;
}

/** 상태 게이지 한 줄: 라벨 + 바 + 숫자 */
function StatGauge({ label, value, fillClassName }: StatGaugeProps) {
  return (
    <View className="flex-row items-center gap-2" accessible accessibilityLabel={`${label} ${value}`}>
      <Text className="w-10 font-noto-medium text-11 text-ink-sub">{label}</Text>
      <View className="h-2 flex-1 overflow-hidden rounded-full bg-progress-track">
        {/* 수치는 데이터에 따라 달라지므로 style 로 전달 */}
        <View className={cn('h-full rounded-full', fillClassName)} style={{ width: `${value}%` }} />
      </View>
      <Text className="w-6 text-right font-noto-bold text-11 text-ink">{value}</Text>
    </View>
  );
}

interface MascotInfoCardProps {
  mascot: CharacterProfile;
}

/** 마음이 정보 카드 (너비 248): 이름 + 성장 단계 칩 (숫자 Lv 는 계정 레벨에만 쓴다), 다음 단계 진행바, 포만감·청결도 게이지 */
export default function MascotInfoCard({ mascot }: MascotInfoCardProps) {
  const nextStageLabel = getNextStageLabel(mascot.level);
  // 최고 단계면 진행바를 가득 채운다
  const progress = nextStageLabel ? Math.min(Math.max(mascot.progress, 0), 100) : 100;
  const progressText = nextStageLabel ? `${nextStageLabel}까지 ${progress}%` : '최고 단계';

  return (
    <View className="w-[248px] rounded-card bg-surface px-3.5 py-3 ios:shadow-card android:elevation-card">
      <View className="flex-row items-center gap-1.5">
        <Text className="mr-0.5 font-noto-bold text-16 text-ink">{mascot.name}</Text>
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

      <View className="mt-2.5 gap-1.5 border-t border-line pt-2.5">
        <StatGauge label={STAT_LABELS.fullness} value={toFullness(mascot.hunger)} fillClassName="bg-stat-fullness" />
        <StatGauge
          label={STAT_LABELS.cleanliness}
          value={toCleanliness(mascot.dirtiness)}
          fillClassName="bg-stat-clean"
        />
      </View>
    </View>
  );
}
