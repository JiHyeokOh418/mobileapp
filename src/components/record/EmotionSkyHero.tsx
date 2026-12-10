import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { POINT_JUMP_DURATION_MS } from '@/components/character/characterAnim';
import type { CharacterLayerParams } from '@/components/character/characterAssets';
import CharacterFigure from '@/components/character/CharacterFigure';
import HomeSkyScene from '@/components/home/HomeSkyScene';
import EmotionTag from '@/components/mypage/EmotionTag';
import { GlassBackButton, SpeechBubble, mascotTopMargin } from '@/components/scene/sceneParts';
import { HOME_SCENES, RECORD_SCENE_LINES } from '@/constants/homeScene';
import type { Weather } from '@/constants/mypage';
import { colors, layout } from '@/theme';

/** ScreenContainer 의 좌우 여백 (하늘 장면은 화면 끝까지 꽉 채운다) */
const SCREEN_PADDING_X = 16;

interface EmotionSkyHeroProps {
  /** 그날 기록한 날씨 */
  weather: Weather;
  /** 지금 내 캐릭터 단계·꽃 (표정은 그날 날씨 표정) */
  character: Pick<CharacterLayerParams, 'level' | 'flowerId'>;
  /** 날짜 제목 ("12월 10일 (목)") */
  title: string;
  onPressBack: () => void;
  /** 감정 태그 (없으면 안 보인다) */
  moodTag: string | null;
  /** 기록 시각 ("오후 9:12") */
  timeText: string;
}

/**
 * 마음 기록 상세 위쪽: 그날 날씨 하늘 장면(홈과 같은 장면) 위에 날짜, 말풍선, 그날 표정의 마음이,
 * 날씨 이름·감정 태그·기록 시각. 예전 WeatherMoodCard 자리를 대신한다.
 * 마음이는 누르면 한 번 뛴다
 */
export default function EmotionSkyHero({ weather, character, title, onPressBack, moodTag, timeText }: EmotionSkyHeroProps) {
  const insets = useSafeAreaInsets();
  const [height, setHeight] = useState(0);
  const [jumping, setJumping] = useState(false);
  const jumpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (jumpTimer.current) clearTimeout(jumpTimer.current);
  }, []);

  const jump = () => {
    if (jumping) return;
    setJumping(true);
    jumpTimer.current = setTimeout(() => setJumping(false), POINT_JUMP_DURATION_MS);
  };

  const bubble = RECORD_SCENE_LINES[weather.id];

  return (
    <View
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      // 장면이 화면 끝까지 차도록 ScreenContainer 의 여백만큼 밖으로 (상단 인셋은 className 으로 줄 수 없어 style)
      style={{ marginHorizontal: -SCREEN_PADDING_X, marginTop: -(insets.top + layout.screenPaddingTop) }}
    >
      <HomeSkyScene id={weather.id} height={height} />

      <View className="px-4 pb-4" style={{ paddingTop: insets.top + layout.screenPaddingTop }}>
        <View className="h-12 flex-row items-center gap-3">
          <GlassBackButton onPress={onPressBack} />
          <Text className="flex-1 font-noto-bold text-20 text-home-sky-ink" accessibilityRole="header" numberOfLines={1}>
            {title}
          </Text>
        </View>

        <View className="mt-[60px] items-center">
          <SpeechBubble
            lines={bubble.lines}
            emoji={bubble.emoji}
            color={HOME_SCENES[weather.id].bubble}
            textColor={colors['home-sky-ink']}
          />
        </View>

        {/* 그날 표정의 마음이: 언덕 위. 자라도 말풍선과 머리 사이가 같다 */}
        <View className="items-center" style={{ marginTop: mascotTopMargin(character.level, character.flowerId) }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${weather.label} 날의 마음이, 누르면 반응해요`} onPress={jump}>
            <CharacterFigure
              level={character.level}
              flowerId={character.flowerId}
              expressionId={weather.expressionId}
              jumping={jumping}
              className="h-[185px] w-[170px]"
              accessibilityLabel={`${weather.label} 날의 마음이`}
            />
          </Pressable>
        </View>

        {/* 날씨 이름 · 감정 태그 · 기록 시각 */}
        <View className="mt-2 items-center gap-2">
          <View className="flex-row items-center gap-1.5">
            <Image source={weather.image} style={{ width: 26, height: 26 }} accessibilityIgnoresInvertColors />
            <Text className="font-noto-bold text-[22px] leading-[30px] text-ink">{weather.label}</Text>
          </View>
          <View className="flex-row items-center gap-2">
            {moodTag && <EmotionTag label={moodTag} />}
            <View className="flex-row items-center gap-0.5">
              <Ionicons name="checkmark" size={14} color={colors['ink-sub']} />
              <Text className="font-noto text-12 text-ink-sub">{timeText}</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
