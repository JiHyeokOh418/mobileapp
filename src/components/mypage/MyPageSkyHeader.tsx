import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HomeSkyScene from '@/components/home/HomeSkyScene';
import type { HomeSceneId } from '@/constants/homeScene';
import { colors, layout } from '@/theme';

/** 띠 높이 (상태바 제외). 시안(상태바 54 포함 200)보다 제목·카드를 조금 내려 위가 답답하지 않게 */
const BAND_HEIGHT = 176;
/** 홈 하늘 장면을 그대로 깔고 위쪽만 잘라 쓴다 (구름·해는 장면 위쪽에 있다) */
const SCENE_HEIGHT = 551;
/** ScreenContainer 의 좌우 여백 (하늘 띠는 화면 끝까지 꽉 채운다) */
const SCREEN_PADDING_X = 16;
/** 프로필 카드가 띠 아래쪽에 겹쳐 올라오는 높이 (화면에서 카드에 음수 여백으로 준다) */
export const MYPAGE_CARD_OVERLAP = 96;

/**
 * 마이페이지 위쪽: 오늘 마음 날씨 하늘 띠 (홈·기록과 같은 장면) + 제목.
 * 아래쪽은 크림으로 번지고, 그 위에 프로필 카드가 겹쳐 올라온다
 */
export default function MyPageSkyHeader({ sceneId }: { sceneId: HomeSceneId }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="overflow-hidden"
      // 하늘이 화면 끝까지 차도록 ScreenContainer 의 여백만큼 밖으로 (상단 인셋은 className 으로 줄 수 없어 style)
      style={{
        height: insets.top + BAND_HEIGHT,
        marginHorizontal: -SCREEN_PADDING_X,
        marginTop: -(insets.top + layout.screenPaddingTop),
      }}
    >
      <HomeSkyScene id={sceneId} height={SCENE_HEIGHT} />
      {/* 아래 90 을 크림으로 덮어 아래 화면과 경계 없이 잇는다 */}
      <View
        pointerEvents="none"
        className="absolute inset-x-0 bottom-0 h-[90px]"
        style={{ backgroundImage: `linear-gradient(180deg, rgba(255, 249, 238, 0) 0%, ${colors.app} 100%)` }}
      />
      <Text
        className="ml-5 font-noto-bold text-[22px] leading-[30px] text-home-sky-ink"
        style={{ marginTop: insets.top + 24 }}
        accessibilityRole="header"
      >
        마이페이지
      </Text>
    </View>
  );
}
