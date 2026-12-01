import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, Text, View, type ImageSourcePropType } from 'react-native';

import type { OngoingCounsel } from '@/mocks/counsel';
import { colors } from '@/theme';

interface OngoingCounselCardProps {
  counsel: OngoingCounsel;
  mascotSource: ImageSourcePropType | null;
  onPressContinue?: () => void;
}

/** 진행 중인 상담 영역 (높이 148) */
export default function OngoingCounselCard({ counsel, mascotSource, onPressContinue }: OngoingCounselCardProps) {
  return (
    <View className="h-[148px] flex-row pl-4">
      <View className="flex-1">
        <View className="h-7 flex-row items-center gap-1.5 self-start rounded-chip bg-surface px-3">
          <View className="h-2 w-2 rounded-full bg-ongoing-dot" />
          <Text className="font-noto-bold text-12 text-ink">진행 중인 상담</Text>
        </View>
        <Text className="mt-3 font-noto-bold text-18 text-ink">{counsel.title}</Text>
        <Text className="mt-0.5 font-noto text-12 text-ink-sub">
          오늘 {counsel.startedAt} 시작 · {counsel.turnCount}회 대화
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="이어서 대화하기"
          onPress={onPressContinue}
          className="mt-3 h-11 w-[172px] flex-row items-center justify-center gap-1 rounded-button bg-primary active:opacity-85"
        >
          <Text className="font-noto-bold text-14 text-on-primary">이어서 대화하기</Text>
          <Ionicons name="chevron-forward" size={16} color={colors['on-primary']} />
        </Pressable>
      </View>

      <View className="w-28 items-center">
        <View className="h-[52px] w-[104px] items-center justify-center rounded-card border border-bubble-line bg-bubble">
          <Text className="text-center font-noto-bold text-13 text-ink">
            오늘 상담이{'\n'}진행중이에요!
          </Text>
          {/* 말풍선 꼬리: 45° 회전한 사각형의 오른쪽·아래 테두리만 노출 */}
          <View className="absolute -bottom-[6px] h-2.5 w-2.5 rotate-45 border-b border-r border-bubble-line bg-bubble" />
        </View>
        {mascotSource ? (
          <Image
            source={mascotSource}
            className="mt-2 h-[86px] w-[62px]"
            resizeMode="contain"
            accessibilityLabel="마음이 캐릭터"
          />
        ) : (
          <View className="mt-2 h-[86px] w-[62px] rounded-card bg-placeholder" accessibilityLabel="마음이 캐릭터" />
        )}
      </View>
    </View>
  );
}
