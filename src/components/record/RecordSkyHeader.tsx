import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Emoji from '@/components/common/Emoji';
import HomeSkyScene from '@/components/home/HomeSkyScene';
import { GlassBackButton } from '@/components/scene/sceneParts';
import type { HomeSceneId } from '@/constants/homeScene';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

/** 띠 높이 (상태바 제외). 시안: 상태바 54 포함 214 */
const BAND_HEIGHT = 160;
/** 홈 하늘 장면을 그대로 깔고 위쪽만 잘라 쓴다 (구름·해는 장면 위쪽에 있다) */
const SCENE_HEIGHT = 551;
/** ScreenContainer 의 좌우 여백 (하늘 띠는 화면 끝까지 꽉 채운다) */
const SCREEN_PADDING_X = 16;

interface RecordSkyHeaderProps {
  /** 오늘 마음 날씨 (기록이 없으면 none) */
  sceneId: HomeSceneId;
  /** "12월 10일 (목)" */
  dateText: string;
  doneCount: number;
  totalCount: number;
  onPressBack: () => void;
}

/**
 * 기록 탭 위쪽: 오늘 마음 날씨 하늘 띠 (홈과 같은 장면) 위에 뒤로가기·날짜, 제목, 오늘 기록 수.
 * 아래쪽은 크림으로 번져 노트 책장과 이어진다
 */
export default function RecordSkyHeader({ sceneId, dateText, doneCount, totalCount, onPressBack }: RecordSkyHeaderProps) {
  const insets = useSafeAreaInsets();
  const height = insets.top + BAND_HEIGHT;

  return (
    <View
      className="overflow-hidden"
      // 하늘이 화면 끝까지 차도록 ScreenContainer 의 여백만큼 밖으로 (상단 인셋은 className 으로 줄 수 없어 style)
      style={{ height, marginHorizontal: -SCREEN_PADDING_X, marginTop: -(insets.top + layout.screenPaddingTop) }}
    >
      <HomeSkyScene id={sceneId} height={SCENE_HEIGHT} />
      {/* 아래 90 을 크림으로 덮어 노트 책장과 경계 없이 잇는다 */}
      <View
        pointerEvents="none"
        className="absolute inset-x-0 bottom-0 h-[90px]"
        style={{ backgroundImage: `linear-gradient(180deg, rgba(255, 249, 238, 0) 0%, ${colors.app} 100%)` }}
      />

      <View className="px-4" style={{ paddingTop: insets.top + layout.screenPaddingTop }}>
        <View className="h-12 flex-row items-center justify-between">
          <GlassBackButton onPress={onPressBack} />
          <View className="h-[30px] justify-center rounded-full border border-glass-line bg-chip px-3">
            <Text className="font-noto-bold text-12 text-home-sky-ink">{dateText}</Text>
          </View>
        </View>

        <View className="ml-1 mt-3.5 flex-row items-center gap-1.5">
          <Text className="font-noto-bold text-[22px] leading-[30px] text-home-sky-ink" accessibilityRole="header">
            마음이의 기록장
          </Text>
          <Emoji name="pencil" size={22} />
        </View>

        {/* 오늘 기록 수 + 점 (마친 만큼 초록) */}
        <View
          className="ml-1 mt-1.5 h-7 flex-row items-center gap-2 self-start rounded-full border border-glass-line bg-chip px-3"
          accessible
          accessibilityLabel={`오늘 기록 ${totalCount}개 중 ${doneCount}개`}
        >
          <Text className="font-noto-bold text-12 text-home-sky-ink">
            오늘 기록 {doneCount} / {totalCount}
          </Text>
          <View className="flex-row gap-1">
            {Array.from({ length: totalCount }, (_, i) => (
              <View key={`dot-${i}`} className={cn('h-[7px] w-[7px] rounded-full', i < doneCount ? 'bg-primary' : 'bg-home-sky-ink/25')} />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
