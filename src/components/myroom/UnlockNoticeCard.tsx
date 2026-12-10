import { Image, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Season, ShopItem } from '@/apis/shop.api';
import { getItemImage } from '@/components/item/itemAssets';
import { SheetButton } from '@/components/myroom/ItemUseSheet';
import NamePlate from '@/components/myroom/NamePlate';
import { BURST_STYLE, CREAM_CARD_SHADOW, WOOD_STYLE } from '@/components/myroom/woodStyles';
import { SEASON_LABEL } from '@/components/shop/shopItemView';

/** 계정 최고 레벨 (백엔드 USER_LEVEL_EXP 가 15단계) */
const ACCOUNT_MAX_LEVEL = 15;

interface UnlockNoticeCardProps {
  /** 새로 된 계정 레벨 */
  level: number;
  /** 이번에 열린 지금 계절 간식 */
  snack: ShopItem;
  season: Season;
  /** 동작 줄이기면 등장 애니메이션 없이 */
  still: boolean;
  onConfirm: () => void;
  onPressShop: () => void;
}

/**
 * 간식 해금 알림 (계정 레벨 5·10·15). 계정 레벨업 연출의 어두운 화면 위로 아래에서 올라온다.
 * 결과 시트와 같은 나무판 모양: 위로 걸친 노란 액자 안에 간식 그림 → 문구 → [상점 가기] [확인]
 */
export default function UnlockNoticeCard({ level, snack, season, still, onConfirm, onPressShop }: UnlockNoticeCardProps) {
  const insets = useSafeAreaInsets();
  const image = getItemImage(snack.itemId);
  const isMax = level >= ACCOUNT_MAX_LEVEL;

  return (
    <Animated.View
      entering={still ? undefined : FadeInDown.duration(350)}
      className="absolute inset-x-0 bottom-0 px-2.5"
      // 하단 인셋은 기기마다 달라 className 으로 줄 수 없음
      style={{ paddingBottom: insets.bottom + 12 }}
    >
      <View className="rounded-[26px] border-[3px] border-room-wood-line p-2.5" style={WOOD_STYLE.frame}>
        <View className="items-center rounded-[18px] bg-room-drawer px-4 pb-4 pt-[18px]" style={{ boxShadow: CREAM_CARD_SHADOW }}>
          {/* 큰 동그라미 액자: 카드 위 테두리 밖으로 걸쳐 나온다 (결과 시트와 같은 자리) */}
          <View
            className="-mt-[62px] h-24 w-24 items-center justify-center rounded-full border-[3px] border-room-tile-line"
            style={BURST_STYLE}
          >
            {image && <Image source={image} resizeMode="contain" className="h-[60px] w-[60px]" />}
          </View>

          <View
            accessible
            accessibilityRole="alert"
            accessibilityLabel={`Lv.${level} 달성. ${isMax ? '최고 레벨이 됐어요. ' : ''}새 간식 ${snack.name}이 열렸어요`}
            className="items-center"
          >
            <View className="mt-3">
              <NamePlate text={`Lv.${level} 달성`} size="md" />
            </View>
            <Text className="mt-2.5 font-noto-bold text-18 text-room-ink">{isMax ? '최고 레벨이 됐어요!' : '새 간식이 열렸어요!'}</Text>
            <Text className="mt-1 font-noto-bold text-14 text-room-ink-sub">
              {snack.name} · {SEASON_LABEL[season]} 간식
            </Text>
          </View>

          <View className="mt-4 w-full flex-row gap-2.5">
            <SheetButton label="상점 가기" variant="secondary" onPress={onPressShop} />
            <SheetButton label="확인" variant="primary" onPress={onConfirm} />
          </View>
        </View>
      </View>
    </Animated.View>
  );
}
