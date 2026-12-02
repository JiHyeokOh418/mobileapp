import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import type { CharacterLayerParams } from '@/components/character/characterAssets';
import CharacterFigure from '@/components/character/CharacterFigure';
import { colors } from '@/theme';

interface CharacterCardProps {
  /** 꽃·성장 단계를 붙인 캐릭터 이름 (불러오는 중이면 null) */
  characterName: string | null;
  /** 보유 포인트 (불러오는 중이면 null) */
  totalPoints: number | null;
  character: CharacterLayerParams;
  onPressChat?: () => void;
}

/** 캐릭터 + 대화 CTA 영역 */
export default function CharacterCard({ characterName, totalPoints, character, onPressChat }: CharacterCardProps) {
  return (
    <View className="px-4">
      <View className="h-7 flex-row items-center gap-2">
        <View className="h-7 justify-center rounded-chip bg-chip px-3">
          <Text className="font-noto-bold text-12 text-accent-blue">{characterName ?? '-'}</Text>
        </View>
        <View className="h-7 justify-center rounded-chip bg-chip px-3">
          <Text className="font-noto-bold text-12 text-accent-green">{totalPoints === null ? '-' : `${totalPoints.toLocaleString('ko-KR')}P`}</Text>
        </View>
        <Text className="ml-auto font-noto text-12 text-ink-sub">1 / 5</Text>
      </View>

      <View className="mt-2 h-[108px] flex-row items-center">
        <CharacterFigure {...character} className="h-[108px] w-[76px]" accessibilityLabel={characterName ? `${characterName} 캐릭터` : '캐릭터'} />

        <View className="ml-4 flex-1">
          <Text className="font-noto-bold text-15 text-ink">
            오늘 하루는 어떠셨나요?{'\n'}천천히 얘기해주세요
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="마음이와 대화하기"
            onPress={onPressChat}
            className="mt-2.5 h-11 flex-row items-center justify-center gap-1 rounded-button bg-primary active:opacity-85 ios:shadow-card android:elevation-card"
          >
            <Text className="font-noto-bold text-14 text-on-primary">대화하기</Text>
            <Ionicons name="chevron-forward" size={16} color={colors['on-primary']} />
          </Pressable>
        </View>
      </View>

      {/* 페이지 인디케이터 (첫 번째 활성) */}
      <View className="mt-4 flex-row items-center justify-center gap-1">
        <View className="h-1.5 w-5 rounded-full bg-primary" />
        {[0, 1, 2, 3].map((i) => (
          <View key={i} className="h-1.5 w-1.5 rounded-full bg-divider" />
        ))}
      </View>
    </View>
  );
}
