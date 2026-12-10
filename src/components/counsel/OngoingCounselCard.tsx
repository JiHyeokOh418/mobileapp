import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import type { LivelyCharacterParams } from '@/components/character/characterProfile';
import type { CounselCardCopy } from '@/components/counsel/counselAccessCopy';
import FloatingMascot from '@/components/counsel/FloatingMascot';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface OngoingCounselCardProps {
  copy: CounselCardCopy;
  /** 상태 칩의 점을 초록색(진행 중·참여 가능)으로 표시할지 */
  isLive: boolean;
  /** 버튼을 누를 수 있는지 (진입 불가 상태면 흐리게 비활성) */
  canPress: boolean;
  character: LivelyCharacterParams;
  onPress?: () => void;
}

/** 진행 중인(또는 다음) 상담 영역 (최소 높이 148, 상태 태그만큼 늘어남) */
export default function OngoingCounselCard({ copy, isLive, canPress, character, onPress }: OngoingCounselCardProps) {
  return (
    <View className="min-h-[148px] flex-row items-center pl-4">
      <View className="flex-1">
        <View className="h-7 flex-row items-center gap-1.5 self-start rounded-chip bg-surface px-3">
          <View className={cn('h-2 w-2 rounded-full', isLive ? 'bg-ongoing-dot' : 'bg-unchecked')} />
          <Text className="font-noto-bold text-12 text-ink">{copy.chip}</Text>
        </View>
        <Text className="mt-3 font-noto-bold text-18 text-ink" numberOfLines={1}>
          {copy.title}
        </Text>
        {/* 상태 태그: 참여 가능·진행 중이면 파란색 + 반짝이, 그 외(예정·마감·없음)는 회색 */}
        <View
          className={cn(
            'mt-1.5 h-6 flex-row items-center gap-1 self-start rounded-full px-2.5',
            isLive ? 'bg-soft-blue' : 'border border-line bg-surface',
          )}
        >
          {isLive && <Ionicons name="sparkles" size={13} color={colors['accent-blue']} />}
          <Text
            numberOfLines={1}
            className={cn('font-noto-bold text-12', isLive ? 'text-accent-blue' : 'text-ink-sub')}
          >
            {copy.status}
          </Text>
        </View>
        <Text className="mt-1 font-noto text-12 text-ink-sub" numberOfLines={1}>
          {copy.caption}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.action}
          accessibilityState={{ disabled: !canPress }}
          disabled={!canPress}
          onPress={onPress}
          className={cn(
            'mt-3 h-11 w-[172px] flex-row items-center justify-center gap-1 rounded-button bg-primary active:opacity-85',
            !canPress && 'opacity-40',
          )}
        >
          <Text className="font-noto-bold text-14 text-on-primary">{copy.action}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors['on-primary']} />
        </Pressable>
      </View>

      {/* 말풍선을 빼고 마음이를 키워 세로 가운데에 둔다 (상태는 왼쪽 상태 태그로 보여 준다) */}
      {/* 둥실둥실 떠 있고, 참여 가능·진행 중이면 머리 주변이 반짝인다 */}
      <View className="w-36 items-center justify-center">
        <FloatingMascot character={character} sparkle={isLive} />
      </View>
    </View>
  );
}
