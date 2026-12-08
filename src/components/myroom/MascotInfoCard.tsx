import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { getNextStageLabel, getStageLabel } from '@/components/character/characterAssets';
import {
  STAT_LABELS,
  toCleanliness,
  toFullness,
  type CharacterProfile,
} from '@/components/character/characterProfile';
import Emoji from '@/components/common/Emoji';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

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
  /** true 면 한 줄 알약(이름·단계·포만감·청결도)으로 접어서 방을 덜 가린다 */
  collapsed?: boolean;
  /** 접기/펼치기 (없으면 접기 버튼을 그리지 않는다) */
  onToggle?: () => void;
}

/** 성장 단계 칩 (새싹·잎·봉오리·만개) */
function StageChip({ level }: { level: number }) {
  return (
    <View className="h-[22px] justify-center rounded-full border border-primary bg-soft-blue px-2">
      <Text className="font-noto-bold text-11 text-accent-blue">{getStageLabel(level)}</Text>
    </View>
  );
}

/**
 * 접은 상태: 펼친 카드의 첫 줄만 남긴 모양 (같은 너비 248·모서리·안쪽 여백).
 * 이름·단계 칩·화살표 위치가 펼친 카드와 같아서 접고 펼칠 때 높이만 바뀐다. 누르면 펼친다
 */
function CollapsedPill({ mascot, onToggle }: { mascot: CharacterProfile; onToggle?: () => void }) {
  const fullness = toFullness(mascot.hunger);
  const cleanliness = toCleanliness(mascot.dirtiness);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${mascot.name} 정보 펼치기, ${STAT_LABELS.fullness} ${fullness}, ${STAT_LABELS.cleanliness} ${cleanliness}`}
      accessibilityState={{ expanded: false }}
      onPress={onToggle}
      className="w-[248px] flex-row items-center gap-1.5 rounded-card bg-surface px-3.5 py-3 active:opacity-80 ios:shadow-card android:elevation-card"
    >
      <Text numberOfLines={1} className="mr-0.5 shrink font-noto-bold text-16 text-ink">
        {mascot.name}
      </Text>
      <StageChip level={mascot.level} />
      {/* 돌봄 버튼과 같은 아이콘: 쿠키 = 포만감, 비눗방울 = 청결도 (오른쪽 정렬, 화살표 바로 앞) */}
      <View className="ml-auto flex-row items-center gap-2">
        <View className="flex-row items-center gap-0.5">
          <Emoji name="cookie" size={16} />
          <Text className="font-noto-bold text-13 text-ink">{fullness}</Text>
        </View>
        <View className="flex-row items-center gap-0.5">
          <Emoji name="bubbles" size={16} />
          <Text className="font-noto-bold text-13 text-ink">{cleanliness}</Text>
        </View>
      </View>
      <Ionicons name="chevron-down" size={18} color={colors['ink-muted']} />
    </Pressable>
  );
}

/** 마음이 정보 카드 (너비 248): 이름 + 성장 단계 칩 (숫자 Lv 는 계정 레벨에만 쓴다), 다음 단계 진행바, 포만감·청결도 게이지 */
export default function MascotInfoCard({ mascot, collapsed = false, onToggle }: MascotInfoCardProps) {
  if (collapsed) return <CollapsedPill mascot={mascot} onToggle={onToggle} />;

  // 만개(4레벨)도 경험치를 채우면 다시 새싹으로 돌아가므로 항상 다음 단계가 있다
  const nextStageLabel = getNextStageLabel(mascot.level);
  const progress = Math.min(Math.max(mascot.progress, 0), 100);
  const progressText = `${nextStageLabel}까지 ${progress}%`;

  return (
    <View className="w-[248px] rounded-card bg-surface px-3.5 py-3 ios:shadow-card android:elevation-card">
      <View className="flex-row items-center gap-1.5">
        <Text className="mr-0.5 font-noto-bold text-16 text-ink">{mascot.name}</Text>
        <StageChip level={mascot.level} />
        {onToggle && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${mascot.name} 정보 접기`}
            accessibilityState={{ expanded: true }}
            onPress={onToggle}
            hitSlop={10}
            className="ml-auto active:opacity-60"
          >
            <Ionicons name="chevron-up" size={18} color={colors['ink-muted']} />
          </Pressable>
        )}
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
