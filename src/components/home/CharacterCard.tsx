import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, Text, View, type ImageSourcePropType } from 'react-native';

import { colors } from '@/theme';

interface CharacterCardProps {
  characterName: string;
  totalPoints: number;
  mascotSource: ImageSourcePropType | null;
  onPressChat?: () => void;
}

/** 캐릭터 + 대화 CTA 영역 (높이 144) */
export default function CharacterCard({ characterName, totalPoints, mascotSource, onPressChat }: CharacterCardProps) {
  return (
    <View className="h-36 px-4">
      <View className="h-7 flex-row gap-2">
        <View className="h-7 justify-center rounded-chip bg-chip px-3">
          <Text className="font-noto-bold text-12 text-accent-blue">{characterName}</Text>
        </View>
        <View className="h-7 justify-center rounded-chip bg-chip px-3">
          <Text className="font-noto-bold text-12 text-accent-green">{totalPoints.toLocaleString('ko-KR')}P</Text>
        </View>
      </View>

      <View className="mt-2 h-[108px] flex-row items-center">
        {mascotSource ? (
          <Image
            source={mascotSource}
            className="h-[108px] w-[76px]"
            resizeMode="contain"
            accessibilityLabel={`${characterName} 캐릭터`}
          />
        ) : (
          <View
            className="h-[108px] w-[76px] rounded-card bg-placeholder"
            accessibilityLabel={`${characterName} 캐릭터`}
          />
        )}

        <View className="ml-4 flex-1">
          <Text className="font-noto-bold text-15 text-ink">
            오늘 하루는 어떠셨나요?{'\n'}천천히 얘기해주세요
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="마음이와 대화하기"
            onPress={onPressChat}
            className="mt-2.5 h-11 flex-row items-center justify-center gap-1 rounded-button bg-primary active:opacity-85"
          >
            <Text className="font-noto-bold text-14 text-on-primary">대화하기</Text>
            <Ionicons name="chevron-forward" size={16} color={colors['on-primary']} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
