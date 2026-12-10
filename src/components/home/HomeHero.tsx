import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { LivelyCharacterParams } from '@/components/character/characterProfile';
import CharacterFigure from '@/components/character/CharacterFigure';
import Emoji, { type EmojiName } from '@/components/common/Emoji';
import HomeSkyScene from '@/components/home/HomeSkyScene';
import { SpeechBubble, mascotTopMargin } from '@/components/scene/sceneParts';
import { HOME_SCENES, type HomeSceneId } from '@/constants/homeScene';
import { weathers } from '@/constants/mypage';
import { useLivelyExpression } from '@/hooks/useLivelyExpression';
import { colors, layout } from '@/theme';

/** 마음이 크기 (화면 폭 390 기준, 예전 홈과 같다) */
const FIGURE_W = 170;
const FIGURE_H = 185;
/** 발밑 그림자 타원: 너비·높이, 자리 아래에서 타원 가운데까지 */
const SHADOW_W = 140;
const SHADOW_H = 22;
const SHADOW_CENTER_BOTTOM = 8;
/** 가운데는 언덕 그림자색(home-hill-shadow)보다 조금 진하게, 가장자리는 투명하게 */
const SHADOW_FILL = 'radial-gradient(circle, rgba(50, 80, 40, 0.3) 0%, rgba(50, 80, 40, 0.16) 38%, rgba(50, 80, 40, 0) 70%)';
/** ScreenContainer 의 좌우 여백 (홈 위쪽 장면은 화면 끝까지 꽉 채운다) */
const SCREEN_PADDING_X = 16;
/** 오늘 마음 날씨 칩: 날씨 이모지 + 이름 (기록이 없으면 연필 + "마음 날씨 남기기"). 이름은 마음 기록과 같은 weathers 를 쓴다 */
const CHIP_EMOJI: Record<HomeSceneId, EmojiName> = {
  none: 'pencil',
  rain: 'cloud_with_rain',
  cloudy: 'cloud',
  partly: 'sun_behind_small_cloud',
  clear: 'sun',
  sunny: 'sun_with_face',
};
const chipLabel = (id: HomeSceneId) => (id === 'none' ? '마음 날씨 남기기' : (weathers.find((w) => w.id === id)?.label ?? ''));

interface HomeHeroProps {
  /** 오늘 마음 날씨 (기록이 없으면 none) */
  sceneId: HomeSceneId;
  /** 인사 줄 (GreetingHeader tone="glass") */
  header: ReactNode;
  /** 꽃·성장 단계를 붙인 캐릭터 이름 (불러오는 중이면 null) */
  characterName: string | null;
  /** 보유 포인트 (불러오는 중이면 null) */
  totalPoints: number | null;
  character: LivelyCharacterParams;
  onPressChat: () => void;
  /** 오늘 마음 날씨 칩 → 오늘 마음 기록 */
  onPressMood: () => void;
}

/**
 * 홈 위쪽 장면: 오늘 마음 날씨에 맞춘 하늘·언덕 위에 인사, 배지, 말풍선, 마음이, 대화하기 버튼.
 * 상태바 뒤까지, 좌우 끝까지 장면이 차도록 ScreenContainer 의 여백만큼 밖으로 늘린다.
 * 마음이 표정·반응(누르면 놀람 → 웃음, 가끔 섞는 표정)은 예전 CharacterCard 와 같은 useLivelyExpression 을 쓴다
 */
export default function HomeHero({ sceneId, header, characterName, totalPoints, character, onPressChat, onPressMood }: HomeHeroProps) {
  const insets = useSafeAreaInsets();
  const [height, setHeight] = useState(0);
  const lively = useLivelyExpression(character, { celebrateCare: true });
  const scene = HOME_SCENES[sceneId];
  const chip = { emoji: CHIP_EMOJI[sceneId], label: chipLabel(sceneId) };
  const label = characterName ? `${characterName} 캐릭터` : '캐릭터';

  return (
    <View
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      // 장면이 화면 끝까지 차도록 ScreenContainer 의 여백만큼 밖으로 (상단 인셋은 className 으로 줄 수 없어 style)
      style={{ marginHorizontal: -SCREEN_PADDING_X, marginTop: -(insets.top + layout.screenPaddingTop) }}
    >
      <HomeSkyScene id={sceneId} height={height} />

      <View className="px-4 pb-5" style={{ paddingTop: insets.top + layout.screenPaddingTop }}>
        {header}

        {/* 레벨 배지 · 포인트 배지 · 오늘 마음 날씨 칩 */}
        <View className="mt-4 h-7 flex-row items-center gap-2 px-1">
          <View className="h-[26px] flex-row items-center gap-1 rounded-full bg-home-badge-level pl-[7px] pr-2.5">
            <Emoji name="seedling" size={16} />
            <Text className="font-noto-bold text-12 text-home-badge-level-text">{characterName ?? '-'}</Text>
          </View>
          <View className="h-[26px] flex-row items-center gap-1 rounded-full bg-home-badge-point pl-[7px] pr-2.5">
            <Emoji name="money_bag" size={16} />
            <Text className="font-noto-bold text-12 text-home-badge-point-text">
              {totalPoints === null ? '-' : `${totalPoints.toLocaleString('ko-KR')}P`}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`오늘 마음 날씨: ${chip.label}`}
            onPress={onPressMood}
            hitSlop={{ top: 8, bottom: 8 }}
            className="ml-auto h-7 flex-row items-center gap-1 rounded-full border border-glass-line bg-chip pl-[7px] pr-2 active:opacity-80"
          >
            <Emoji name={chip.emoji} size={16} />
            <Text className="font-noto-bold text-12 text-home-sky-ink">{chip.label}</Text>
            <Ionicons name="chevron-forward" size={12} color={colors['home-sky-ink']} />
          </Pressable>
        </View>

        {/* 말풍선: 날씨에 맞춘 반투명 칸 + 마음이 쪽 꼬리 (테두리 없음) */}
        <View className="mt-4 items-center">
          <SpeechBubble lines={scene.lines} emoji={scene.emoji} color={scene.bubble} textColor={colors['home-sky-ink']} />
        </View>

        {/* 마음이: 언덕 위에 서 있다. 누르면 반응한다. 자라도 말풍선과 머리 사이가 같도록 단계별로 자리를 올리고 내린다 */}
        <View className="items-center" style={{ marginTop: mascotTopMargin(character.level, character.flowerId) }}>
          <View style={{ width: FIGURE_W, height: FIGURE_H }}>
            {/* 발밑 그림자: 둥근 사각형 대신 가장자리가 번지는 타원 (정사각형 원형 번짐을 세로로 눌러 만든다) */}
            <View
              pointerEvents="none"
              className="absolute"
              style={{
                left: (FIGURE_W - SHADOW_W) / 2,
                bottom: SHADOW_CENTER_BOTTOM - SHADOW_W / 2,
                width: SHADOW_W,
                height: SHADOW_W,
                backgroundImage: SHADOW_FILL,
                transform: [{ scaleY: SHADOW_H / SHADOW_W }],
              }}
            />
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
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="마음이와 대화하기"
          onPress={onPressChat}
          className="mx-4 mt-3.5 h-[52px] flex-row items-center justify-center gap-1 rounded-button bg-primary active:opacity-85"
        >
          <Text className="font-noto-bold text-14 text-on-primary">대화하기</Text>
          <Ionicons name="chevron-forward" size={16} color={colors['on-primary']} />
        </Pressable>
      </View>
    </View>
  );
}
