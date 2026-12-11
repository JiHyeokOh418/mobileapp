import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HomeSkyScene from '@/components/home/HomeSkyScene';
import { GlassBackButton } from '@/components/scene/sceneParts';
import type { HomeSceneId } from '@/constants/homeScene';
import { colors, layout } from '@/theme';

/** 홈 하늘 장면을 그대로 깔고 위쪽만 잘라 쓴다 */
const SCENE_HEIGHT = 551;
/** ScreenContainer 의 좌우 여백 (하늘 띠는 화면 끝까지 꽉 채운다) */
const SCREEN_PADDING_X = 16;

interface CollectionSkyHeaderProps {
  /** 오늘 마음 날씨 (기록이 없으면 none) */
  sceneId: HomeSceneId;
  /** 띠 높이 (상태바 제외). 아래 화면이 띠 아래쪽에 겹쳐 올라올 만큼 넉넉히 */
  bandHeight: number;
  onPressBack: () => void;
  /** 왼쪽 제목 (다른 화면처럼 뒤로가기 옆, 20 bold) */
  title?: string;
  /** 가운데 제목 (도감 메인의 "MY JOURNAL / 마음 도감" 장식 제목) */
  center?: ReactNode;
  /** 오른쪽 (예: 모은 개수 칩) */
  right?: ReactNode;
}

/**
 * 마음 도감 메인·상세 위쪽: 오늘 마음 날씨 하늘 띠 (홈·기록과 같은 장면) + 뒤로가기 · 제목(왼쪽 또는 가운데) · 오른쪽 칩.
 * 아래쪽은 크림으로 번져 책장·카드와 이어진다
 */
export default function CollectionSkyHeader({ sceneId, bandHeight, onPressBack, title, center, right }: CollectionSkyHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="overflow-hidden"
      // 하늘이 화면 끝까지 차도록 ScreenContainer 의 여백만큼 밖으로 (상단 인셋은 className 으로 줄 수 없어 style)
      style={{
        height: insets.top + bandHeight,
        marginHorizontal: -SCREEN_PADDING_X,
        marginTop: -(insets.top + layout.screenPaddingTop),
      }}
    >
      <HomeSkyScene id={sceneId} height={SCENE_HEIGHT} />
      <View
        pointerEvents="none"
        className="absolute inset-x-0 bottom-0 h-[90px]"
        style={{ backgroundImage: `linear-gradient(180deg, rgba(255, 249, 238, 0) 0%, ${colors.app} 100%)` }}
      />

      {/* 머리 줄은 다른 화면과 같은 자리: 상태바 + 12 에서 시작하는 높이 48 줄 */}
      <View className="h-12 flex-row items-center gap-3 px-4" style={{ marginTop: insets.top + layout.screenPaddingTop }}>
        <GlassBackButton onPress={onPressBack} />
        {title ? (
          <Text className="flex-1 font-noto-bold text-20 text-home-sky-ink" accessibilityRole="header" numberOfLines={1}>
            {title}
          </Text>
        ) : (
          <View className="flex-1" />
        )}
        {right}
      </View>
      {/* 가운데 장식 제목은 뒤로가기·오른쪽 칩 폭과 상관없이 같은 줄 화면 가운데에 */}
      {center && (
        <View
          pointerEvents="none"
          className="absolute inset-x-0 h-12 items-center justify-center"
          style={{ top: insets.top + layout.screenPaddingTop }}
        >
          {center}
        </View>
      )}
    </View>
  );
}
