import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { LivelyCharacterParams } from '@/components/character/characterProfile';
import CharacterFigure from '@/components/character/CharacterFigure';
import CounselRoomScene from '@/components/counsel/CounselRoomScene';
import CounselTitleBar from '@/components/counsel/CounselTitleBar';
import type { CounselCardCopy } from '@/components/counsel/counselAccessCopy';
import { SpeechBubble, mascotTopMargin } from '@/components/scene/sceneParts';
import { COUNSEL_ROOMS, type CounselRoomTime } from '@/constants/counselRoom';
import { useLivelyExpression } from '@/hooks/useLivelyExpression';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

/** ScreenContainer 의 좌우 여백 (방 장면은 화면 끝까지 꽉 채운다) */
const SCREEN_PADDING_X = 16;

interface CounselRoomHeroProps {
  /** 방 시간대 (상담 세션 시간대) */
  time: CounselRoomTime;
  /** 상담 상태 문구 (칩·말풍선 둘째 줄·버튼) */
  copy: CounselCardCopy;
  /** 지금 들어갈 수 있거나 진행 중이면 말풍선 첫 줄을 시간대 인사로 (그 밖에는 상태 문구) */
  showGreeting: boolean;
  /** 상태 칩 점을 초록(진행 중·참여 가능)으로 */
  isLive: boolean;
  /** 버튼을 누를 수 있는지 (들어갈 수 없으면 흐리게) */
  canPress: boolean;
  character: LivelyCharacterParams;
  onPress: () => void;
  onPressBack: () => void;
  /** 넘기면 타이틀 오른쪽에 "새 상담 시작"(+) 버튼 (지금 화면에서는 쓰지 않음) */
  onPressNew?: () => void;
}

/**
 * AI 상담 위쪽: 마음이 방(시간대별 창밖) 위에 타이틀, 상태 칩, 말풍선, 마음이, 상담 버튼.
 * 예전 OngoingCounselCard 의 문구·상태(copy, isLive, canPress)를 그대로 받는다.
 * 상태바 뒤까지, 좌우 끝까지 장면이 차도록 ScreenContainer 의 여백만큼 밖으로 늘린다
 */
export default function CounselRoomHero({
  time,
  copy,
  showGreeting,
  isLive,
  canPress,
  character,
  onPress,
  onPressBack,
  onPressNew,
}: CounselRoomHeroProps) {
  const insets = useSafeAreaInsets();
  const [height, setHeight] = useState(0);
  const lively = useLivelyExpression(character);
  const room = COUNSEL_ROOMS[time];

  return (
    <View
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      // 장면이 화면 끝까지 차도록 ScreenContainer 의 여백만큼 밖으로 (상단 인셋은 className 으로 줄 수 없어 style)
      style={{ marginHorizontal: -SCREEN_PADDING_X, marginTop: -(insets.top + layout.screenPaddingTop) }}
    >
      <CounselRoomScene time={time} height={height} topInset={insets.top} />

      <View className="px-4 pb-3" style={{ paddingTop: insets.top + layout.screenPaddingTop }}>
        <CounselTitleBar title="AI 상담" onPressBack={onPressBack} onPressNew={onPressNew} />

        {/* 상태 칩 (참여 가능 등) · 시간대 칩 (아침 상담 등) */}
        <View className="mt-2.5 flex-row justify-center gap-2">
          <View className="h-7 flex-row items-center gap-1.5 rounded-full border border-glass-line bg-chip px-3">
            <View className={cn('h-2 w-2 rounded-full', isLive ? 'bg-ongoing-dot' : 'bg-unchecked')} />
            <Text className="font-noto-bold text-12 text-ink">{copy.chip}</Text>
          </View>
          <View className="h-7 items-center justify-center rounded-full border border-glass-line bg-chip px-3">
            <Text className="font-noto-bold text-12 text-ink">{room.label} 상담</Text>
          </View>
        </View>

        {/* 말풍선: 창문 아래쪽에 걸쳐 마음이가 건네는 말 */}
        <View className="mt-20 items-center">
          <SpeechBubble
            lines={[showGreeting ? room.greeting : copy.status, copy.caption]}
            emoji={room.emoji}
            color={room.bubble}
            textColor={colors.ink}
          />
        </View>

        {/* 마음이: 러그 위에 서 있다. 누르면 반응한다. 자라도 말풍선과 머리 사이가 같다 */}
        <View className="items-center" style={{ marginTop: mascotTopMargin(character.level, character.flowerId) }}>
          <Pressable accessibilityRole="button" accessibilityLabel="마음이 캐릭터, 누르면 반응해요" onPress={lively.touch}>
            <CharacterFigure
              level={character.level}
              flowerId={character.flowerId}
              expressionId={lively.expressionId}
              jumping={lively.jumping}
              className="h-[185px] w-[170px]"
              accessibilityLabel="마음이"
            />
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.action}
          accessibilityState={{ disabled: !canPress }}
          disabled={!canPress}
          onPress={onPress}
          className={cn(
            'mx-4 mt-10 h-[52px] flex-row items-center justify-center gap-1 rounded-button bg-primary active:opacity-85',
            !canPress && 'opacity-40',
          )}
        >
          <Text className="font-noto-bold text-14 text-on-primary">{copy.action}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors['on-primary']} />
        </Pressable>
      </View>
    </View>
  );
}
