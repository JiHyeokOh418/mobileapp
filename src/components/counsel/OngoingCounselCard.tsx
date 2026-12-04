import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import type { CharacterLayerParams } from '@/components/character/characterAssets';
import CharacterFigure from '@/components/character/CharacterFigure';
import type { CounselCardCopy } from '@/components/counsel/counselAccessCopy';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface OngoingCounselCardProps {
  copy: CounselCardCopy;
  /** 상태 칩의 점을 초록색(진행 중·참여 가능)으로 표시할지 */
  isLive: boolean;
  /** 버튼을 누를 수 있는지 (진입 불가 상태면 흐리게 비활성) */
  canPress: boolean;
  character: CharacterLayerParams;
  onPress?: () => void;
}

/** 진행 중인(또는 다음) 상담 영역 (높이 148) */
export default function OngoingCounselCard({ copy, isLive, canPress, character, onPress }: OngoingCounselCardProps) {
  return (
    <View className="h-[148px] flex-row pl-4">
      <View className="flex-1">
        <View className="h-7 flex-row items-center gap-1.5 self-start rounded-chip bg-surface px-3">
          <View className={cn('h-2 w-2 rounded-full', isLive ? 'bg-ongoing-dot' : 'bg-unchecked')} />
          <Text className="font-noto-bold text-12 text-ink">{copy.chip}</Text>
        </View>
        <Text className="mt-3 font-noto-bold text-18 text-ink" numberOfLines={1}>
          {copy.title}
        </Text>
        <Text className="mt-0.5 font-noto text-12 text-ink-sub" numberOfLines={1}>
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

      <View className="w-28 items-center">
        <View className="h-[52px] w-[104px] items-center justify-center rounded-card border border-bubble-line bg-bubble">
          <Text className="text-center font-noto-bold text-13 text-ink">{copy.bubble}</Text>
          {/* 말풍선 꼬리: 45° 회전한 사각형의 오른쪽·아래 테두리만 노출 */}
          <View className="absolute -bottom-[6px] h-2.5 w-2.5 rotate-45 border-b border-r border-bubble-line bg-bubble" />
        </View>
        <CharacterFigure {...character} className="mt-2 h-[86px] w-[62px]" accessibilityLabel="마음이 캐릭터" />
      </View>
    </View>
  );
}
