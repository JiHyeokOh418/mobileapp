import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HomeSkyScene from '@/components/home/HomeSkyScene';
import { GlassBackButton } from '@/components/scene/sceneParts';
import type { HomeSceneId } from '@/constants/homeScene';
import { colors, layout } from '@/theme';

/** 홈 하늘 장면을 그대로 깔고 위쪽만 잘라 쓴다 */
const SCENE_HEIGHT = 551;
/** ScreenContainer 의 좌우 여백 (하늘 띠는 화면 끝까지 꽉 채운다) */
const SCREEN_PADDING_X = 16;
/** 상태바 아래 머리 줄 위치: 제목이 하늘 위쪽에 붙어 보이지 않게 넉넉히 내린다 */
const ROW_TOP = 30;

interface CollectionSkyHeaderProps {
  /** 오늘 마음 날씨 (기록이 없으면 none) */
  sceneId: HomeSceneId;
  /** 띠 높이 (상태바 제외). 아래 화면이 띠 아래쪽에 겹쳐 올라올 만큼 넉넉히 */
  bandHeight: number;
  onPressBack: () => void;
  /** 가운데 제목 */
  center: ReactNode;
  /** 오른쪽 (예: 모은 개수 칩) */
  right?: ReactNode;
}

/**
 * 마음 도감 메인·상세 위쪽: 오늘 마음 날씨 하늘 띠 (홈·기록과 같은 장면) + 뒤로가기 · 가운데 제목 · 오른쪽 칩.
 * 아래쪽은 크림으로 번져 책장·카드와 이어진다
 */
export default function CollectionSkyHeader({ sceneId, bandHeight, onPressBack, center, right }: CollectionSkyHeaderProps) {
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

      <View className="h-11 flex-row items-center justify-between px-4" style={{ marginTop: insets.top + ROW_TOP }}>
        <GlassBackButton onPress={onPressBack} />
        {right}
      </View>
      {/* 가운데 제목은 뒤로가기·오른쪽 칩 폭과 상관없이 화면 가운데에 */}
      <View pointerEvents="none" className="absolute inset-x-0 h-11 items-center justify-center" style={{ top: insets.top + ROW_TOP }}>
        {center}
      </View>
    </View>
  );
}
