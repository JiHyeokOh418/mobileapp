import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Image, LayoutAnimation, Pressable, Text, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Emoji from '@/components/common/Emoji';
import RoundIconButton from '@/components/layout/RoundIconButton';
import MascotInfoCard from '@/components/myroom/MascotInfoCard';
import type { CharacterProfile } from '@/components/character/characterProfile';
import { useStoredFlag } from '@/hooks/useStoredFlag';
import { colors, layout } from '@/theme';

interface RoomMenuButtonProps {
  label: string;
  iconSource: ImageSourcePropType | null;
  /** 이미지(iconSource)가 없을 때 그릴 벡터 아이콘 (돌봄 버튼과 같은 MaterialCommunityIcons) */
  icon?: ComponentProps<typeof MaterialCommunityIcons>['name'];
  onPress?: () => void;
}

/** 우측 원형 메뉴 버튼 (48 원 + 라벨 알약) */
function RoomMenuButton({ label, iconSource, icon, onPress }: RoomMenuButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="items-center active:opacity-80"
    >
      <View className="h-12 w-12 items-center justify-center rounded-full border-2 border-surface bg-surface ios:shadow-card android:elevation-card">
        {iconSource ? (
          <Image source={iconSource} resizeMode="contain" className="h-7 w-7" />
        ) : icon ? (
          <MaterialCommunityIcons name={icon} size={26} color={colors['accent-blue']} />
        ) : (
          <View className="h-7 w-7 rounded-lg bg-placeholder" />
        )}
      </View>
      <View className="mt-1 h-[18px] justify-center rounded-full bg-surface/90 px-2">
        <Text className="font-noto-bold text-11 text-ink">{label}</Text>
      </View>
    </Pressable>
  );
}

interface RoomTopOverlayProps {
  /** 보유 포인트 (불러오는 중이면 null) */
  points: number | null;
  /** 계정 레벨 (불러오는 중이면 null → 칩을 숨긴다) */
  accountLevel: number | null;
  /** 캐릭터 정보 (불러오는 중이면 null → 정보 카드 자리만 비워 둔다) */
  mascot: CharacterProfile | null;
  shopIconSource: ImageSourcePropType | null;
  bookIconSource: ImageSourcePropType | null;
  onPressBack: () => void;
  onPressShop?: () => void;
  onPressBook?: () => void;
}

/**
 * 방 장면 위 상단 오버레이. 위치 기준은 대화/기록 탭(ScreenContainer + TitleBar)과 같다.
 * - 1행(높이 48, 상단 인셋 + 12 에서 시작, 좌우 16): 뒤로가기 / 계정 레벨 칩 + 포인트 칩
 * - 2행(1행 아래 간격 12): 마음이 정보 카드 / 상점·도감 버튼
 * 빈 영역의 터치는 아래 방 장면으로 통과시킨다(pointerEvents="box-none").
 */
export default function RoomTopOverlay({
  points,
  accountLevel,
  mascot,
  shopIconSource,
  bookIconSource,
  onPressBack,
  onPressShop,
  onPressBook,
}: RoomTopOverlayProps) {
  const insets = useSafeAreaInsets();
  // 마음이 카드가 방을 가린다는 의견: 접어 둘 수 있게 하고, 마지막 상태를 기기에 기억한다 (처음에는 펼친 상태)
  const [cardCollapsed, setCardCollapsed] = useStoredFlag('myroom.mascotCardCollapsed', false);
  const toggleCard = () => {
    // 상자 크기만 부드럽게 바꾸고(update), 빠지는 내용은 바로 사라지게(delete 없음),
    // 새로 생기는 내용은 상자가 다 늘어난 뒤 살짝 나타나게(create + delay) 해서 깜빡임을 없앤다
    LayoutAnimation.configureNext({
      duration: 220,
      update: { type: LayoutAnimation.Types.easeInEaseOut },
      create: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
        duration: 150,
        delay: 200,
      },
    });
    setCardCollapsed(!cardCollapsed);
  };
  const pointLabel = points === null ? '-' : `${points.toLocaleString('ko-KR')}P`;

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 top-0 px-4"
      // 상태바 인셋은 기기마다 달라 className 으로 줄 수 없음 (ScreenContainer 와 같은 계산)
      style={{ paddingTop: insets.top + layout.screenPaddingTop }}
    >
      <View pointerEvents="box-none" className="h-12 flex-row items-center justify-between">
        <RoundIconButton icon="chevron-back" accessibilityLabel="뒤로가기" onPress={onPressBack} />

        <View pointerEvents="box-none" className="flex-row items-center gap-2">
          {accountLevel !== null && (
            <View
              accessible
              accessibilityLabel={`계정 레벨 ${accountLevel}`}
              className="h-9 justify-center rounded-full border border-level-line bg-level-bg px-3 ios:shadow-card android:elevation-card"
            >
              <Text className="font-noto-bold text-13 text-level-text">Lv.{accountLevel}</Text>
            </View>
          )}
          <View
            accessible
            accessibilityLabel={`보유 포인트 ${pointLabel}`}
            className="h-9 flex-row items-center gap-1.5 rounded-full bg-surface pl-2 pr-3 ios:shadow-card android:elevation-card"
          >
            <Emoji name="coin" size={20} />
            <Text className="font-noto-bold text-13 text-ink">{pointLabel}</Text>
          </View>
        </View>
      </View>

      <View pointerEvents="box-none" className="mt-3 flex-row items-start justify-between">
        {mascot ? (
          <MascotInfoCard mascot={mascot} collapsed={cardCollapsed} onToggle={toggleCard} />
        ) : (
          <View className="w-[248px]" />
        )}
        <View pointerEvents="box-none" className="gap-3.5">
          <RoomMenuButton label="상점" iconSource={shopIconSource} icon="storefront-outline" onPress={onPressShop} />
          <RoomMenuButton label="도감" iconSource={bookIconSource} icon="book-heart-outline" onPress={onPressBook} />
        </View>
      </View>
    </View>
  );
}
