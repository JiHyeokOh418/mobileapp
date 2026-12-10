import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import CharacterFigure from '@/components/character/CharacterFigure';
import type { LivelyCharacterParams } from '@/components/character/characterProfile';
import Emoji from '@/components/common/Emoji';
import { useLivelyExpression } from '@/hooks/useLivelyExpression';
import { colors } from '@/theme';

import CharacterBackdrop from '@/components/home/CharacterBackdrop';

/** 캐릭터 크기 (화면 폭 390 기준) */
const FIGURE_W = 170;
const FIGURE_H = 185;

interface CharacterCardProps {
  /** 꽃·성장 단계를 붙인 캐릭터 이름 (불러오는 중이면 null) */
  characterName: string | null;
  /** 보유 포인트 (불러오는 중이면 null) */
  totalPoints: number | null;
  character: LivelyCharacterParams;
  onPressChat: () => void;
}

/** 캐릭터 + 대화 CTA 영역. 캐릭터는 표정이 바뀌고, 누르면 한 번 뛴다 */
export default function CharacterCard({ characterName, totalPoints, character, onPressChat }: CharacterCardProps) {
  const lively = useLivelyExpression(character, { celebrateCare: true });
  const label = characterName ? `${characterName} 캐릭터` : '캐릭터';

  return (
    <View className="px-4">
      <View className="h-7 flex-row items-center gap-2">
        {/* 레벨 배지(파랑 + 새싹) / 포인트 배지(노랑 + 돈주머니) */}
        <View className="h-[26px] flex-row items-center gap-1 rounded-full bg-badge-level pl-[7px] pr-2.5">
          <Emoji name="seedling" size={16} />
          <Text className="font-noto-bold text-12 text-on-primary">{characterName ?? '-'}</Text>
        </View>
        <View className="h-[26px] flex-row items-center gap-1 rounded-full bg-badge-point pl-[7px] pr-2.5">
          <Emoji name="money_bag" size={16} />
          <Text className="font-noto-bold text-12 text-on-primary">{totalPoints === null ? '-' : `${totalPoints.toLocaleString('ko-KR')}P`}</Text>
        </View>
      </View>

      {/* 배지 줄 12px 아래에서 영역 시작, 위 32px 은 장식 원이 들어갈 여백 */}
      <View className="mt-3 items-center pt-8">
        <View style={{ width: FIGURE_W, height: FIGURE_H }}>
          <CharacterBackdrop width={FIGURE_W} height={FIGURE_H} />
          <Pressable accessibilityRole="button" accessibilityLabel={`${label}, 누르면 반응해요`} onPress={lively.touch}>
            <CharacterFigure
              level={character.level}
              flowerId={character.flowerId}
              expressionId={lively.expressionId}
              jumping={lively.jumping}
              className="h-[185px] w-[170px]"
              accessibilityLabel={label}
            />
          </Pressable>
        </View>

        <View className="mt-11 items-center">
          <Text className="font-noto-bold text-17 leading-[25px] text-ink">오늘 하루는 어떠셨나요?</Text>
          {/* 둘째 줄 끝에 3D 하트 */}
          <View className="flex-row items-center gap-1">
            <Text className="font-noto-bold text-17 leading-[25px] text-ink">천천히 얘기해주세요</Text>
            <Emoji name="red_heart" size={16} />
          </View>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="마음이와 대화하기"
        onPress={onPressChat}
        className="mt-4 h-[52px] flex-row items-center justify-center gap-1 rounded-button bg-primary active:opacity-85"
      >
        <Text className="font-noto-bold text-14 text-on-primary">대화하기</Text>
        <Ionicons name="chevron-forward" size={16} color={colors['on-primary']} />
      </Pressable>
    </View>
  );
}
