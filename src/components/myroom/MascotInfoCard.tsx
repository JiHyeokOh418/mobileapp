import { Text, View } from 'react-native';

import { getNextStageLabel, getStageLabel } from '@/components/character/characterAssets';
import type { CharacterProfile } from '@/components/character/characterProfile';
import HudPill from '@/components/myroom/HudPill';

interface MascotInfoCardProps {
  mascot: CharacterProfile;
}

/**
 * 마음이 상태 알약 (너비 206): 새싹 아이콘 + 이름 + 다음 단계 진행바 + %.
 * 포만감·청결도는 방 왼쪽 숫자(RoomTopOverlay)로 옮겼다. 성장 단계 이름은 화면에서 빼고 읽어 주기에만 남긴다
 */
export default function MascotInfoCard({ mascot }: MascotInfoCardProps) {
  // 만개(4레벨)도 경험치를 채우면 다시 새싹으로 돌아가므로 항상 다음 단계가 있다
  const nextStageLabel = getNextStageLabel(mascot.level);
  const progress = Math.min(Math.max(mascot.progress, 0), 100);

  return (
    <HudPill
      icon="sprout"
      width={206}
      accessibilityLabel={`${mascot.name}, ${getStageLabel(mascot.level)}, ${nextStageLabel}까지 ${progress}%`}
    >
      <Text numberOfLines={1} className="mr-2 max-w-[72px] font-noto-bold text-14 text-room-ink">
        {mascot.name}
      </Text>
      <View className="h-2.5 flex-1 overflow-hidden rounded-full bg-room-bar-track">
        {/* 진행률은 데이터에 따라 달라지므로 style 로 전달 */}
        <View className="h-full rounded-full bg-room-bar-fill" style={{ width: `${progress}%` }} />
      </View>
      <Text className="ml-2 font-noto-bold text-12 text-room-ink-sub">{progress}%</Text>
    </HudPill>
  );
}
