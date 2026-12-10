import type { ComponentRef, Ref } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { STAT_LABELS, toCleanliness, toFullness, type CharacterProfile } from '@/components/character/characterProfile';
import RoundIconButton from '@/components/layout/RoundIconButton';
import HudPill from '@/components/myroom/HudPill';
import MascotInfoCard from '@/components/myroom/MascotInfoCard';
import RoomIcon, { type RoomIconName } from '@/components/myroom/RoomIcon';
import { EDGE_TAB_SHADOW } from '@/components/myroom/woodStyles';
import { colors, layout } from '@/theme';

/** 방 위에 바로 올라가는 흰 숫자: RN 은 글자 테두리가 없어서 짙은 갈색 그림자로 테두리처럼 보이게 한다 */
const OUTLINED_NUMBER = {
  textShadowColor: colors['room-stat-outline'],
  textShadowOffset: { width: 0, height: 1.5 },
  textShadowRadius: 2.5,
} as const;

/** 아이콘 아래 짙은 반투명 이름표 */
function RoomLabel({ text }: { text: string }) {
  return (
    <View className="rounded-lg bg-room-label px-[7px]">
      <Text className="font-noto-bold text-11 text-on-primary">{text}</Text>
    </View>
  );
}

/** 왼쪽 상태 (칸 없이 아이콘 + 큰 숫자 + 이름표) */
function RoomStat({ icon, label, value }: { icon: RoomIconName; label: string; value: number }) {
  return (
    <View accessible accessibilityLabel={`${label} ${value}`} className="w-[52px] items-center">
      <RoomIcon name={icon} size={44} />
      <Text className="-mt-2.5 font-noto-bold text-16 text-on-primary" style={OUTLINED_NUMBER}>
        {value}
      </Text>
      <View className="mt-0.5">
        <RoomLabel text={label} />
      </View>
    </View>
  );
}

/** 오른쪽 메뉴 버튼: 화면 오른쪽 끝에 붙은 반투명 반원 탭 (안에 아이콘 + 이름) */
function RoomMenuButton({ label, icon, onPress }: { label: string; icon: RoomIconName; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-[70px] w-[60px] justify-center rounded-l-full border-2 border-r-0 border-room-tab-line bg-room-tab pl-2 active:opacity-80"
      style={{ boxShadow: EDGE_TAB_SHADOW }}
    >
      <View className="items-center self-start">
        <RoomIcon name={icon} size={40} />
        <Text className="-mt-0.5 font-noto-bold text-11 text-room-ink">{label}</Text>
      </View>
    </Pressable>
  );
}

interface RoomTopOverlayProps {
  /** 보유 포인트 (불러오는 중이면 null) */
  points: number | null;
  /** 계정 레벨 (불러오는 중이면 null → 알약을 숨긴다) */
  accountLevel: number | null;
  /** 캐릭터 정보 (불러오는 중이면 null → 마음이 알약·상태 자리만 비워 둔다) */
  mascot: CharacterProfile | null;
  onPressBack: () => void;
  onPressShop?: () => void;
  onPressBook?: () => void;
  /** 레벨 알약 위치를 재는 ref (계정 레벨업 연출이 같은 자리에 알약을 겹쳐 그린다) */
  levelPillRef?: Ref<ComponentRef<typeof View>>;
}

/**
 * 방 장면 위 상단 오버레이. 위치 기준은 대화/기록 탭(ScreenContainer + TitleBar)과 같다.
 * - 1행(높이 48): 뒤로가기 / 레벨 알약 + 포인트 알약 (아이콘이 알약 왼쪽 밖으로 튀어나온다)
 * - 2행부터: 왼쪽은 마음이 상태 알약 → 포만감·청결도 숫자, 오른쪽은 상점·도감 버튼
 * 빈 영역의 터치는 아래 방 장면으로 통과시킨다(pointerEvents="box-none").
 */
export default function RoomTopOverlay({
  points,
  accountLevel,
  mascot,
  onPressBack,
  onPressShop,
  onPressBook,
  levelPillRef,
}: RoomTopOverlayProps) {
  const insets = useSafeAreaInsets();
  const pointLabel = points === null ? '-' : `${points.toLocaleString('ko-KR')}P`;

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 top-0 px-3"
      // 상태바 인셋은 기기마다 달라 className 으로 줄 수 없음 (ScreenContainer 와 같은 계산)
      style={{ paddingTop: insets.top + layout.screenPaddingTop }}
    >
      <View pointerEvents="box-none" className="h-12 flex-row items-center">
        <RoundIconButton icon="chevron-back" accessibilityLabel="뒤로가기" onPress={onPressBack} />
        <View pointerEvents="none" className="flex-1" />
        <View pointerEvents="box-none" className="flex-row items-center gap-2">
          {accountLevel !== null && (
            // collapsable={false}: Android 에서 감싸는 View 가 최적화로 빠지면 위치를 잴 수 없다
            <View ref={levelPillRef} collapsable={false}>
              <HudPill icon="medal" width={78} accessibilityLabel={`계정 레벨 ${accountLevel}`}>
                <Text
                  numberOfLines={1}
                  // 레벨·포인트가 길어져도 알약 밖으로 넘치지 않게 글자를 줄인다
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                  className="flex-1 text-center font-noto-bold text-14 text-room-ink"
                >
                  Lv.{accountLevel}
                </Text>
              </HudPill>
            </View>
          )}
          <HudPill icon="coin" width={80} accessibilityLabel={`보유 포인트 ${pointLabel}`}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className="flex-1 text-center font-noto-bold text-14 text-room-ink"
            >
              {pointLabel}
            </Text>
          </HudPill>
        </View>
      </View>

      <View pointerEvents="box-none" className="mt-2 flex-row items-start justify-between">
        <View pointerEvents="box-none">
          {mascot ? <MascotInfoCard mascot={mascot} /> : <View className="h-[30px]" />}
          {mascot && (
            <View pointerEvents="box-none" className="mt-3 gap-3">
              <RoomStat icon="cookie" label={STAT_LABELS.fullness} value={toFullness(mascot.hunger)} />
              <RoomStat icon="bubbles" label={STAT_LABELS.cleanliness} value={toCleanliness(mascot.dirtiness)} />
            </View>
          )}
        </View>
        <View pointerEvents="box-none" className="-mr-3 items-end gap-3">
          <RoomMenuButton label="상점" icon="shop" onPress={onPressShop} />
          <RoomMenuButton label="도감" icon="book" onPress={onPressBook} />
        </View>
      </View>
    </View>
  );
}
