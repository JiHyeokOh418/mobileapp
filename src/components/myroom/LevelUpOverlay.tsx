import { Image as AnimatedImage } from 'expo-image';
import { cssInterop } from 'nativewind';
import { useEffect, useMemo, useState } from 'react';
import { Image, Modal, Text, View, type ImageSourcePropType } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInLeft,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { GROW_ANIM_DURATION_MS, type LevelUpEffect } from '@/components/character/characterAnim';
import StickerBook, { type BookSticker } from '@/components/collection/StickerBook';
import { COLLECTION_TABS } from '@/components/collection/collectionView';
import { PrimaryButton } from '@/components/common/Buttons';
import { useFlowerCollection } from '@/hooks/useCollection';

// expo-image 는 NativeWind 기본 지원 대상이 아니라 className → style 연결을 등록한다
cssInterop(AnimatedImage, { className: 'style' });

/** 연출 단계: 그림 재생 → 문구 → 버튼 → (replant 만) 꽃이 도감으로 들어감 */
type Phase = 'playing' | 'message' | 'done' | 'collecting';

/** 꽃 그림이 다 나타난 뒤 문구를 띄우기까지 (replant) */
const FLOWER_FADE_MS = 900;
/** 문구가 나온 뒤 버튼을 띄우기까지 */
const BUTTON_DELAY_MS = 700;

// "새 꽃씨 심기" 뒤: 도감 등장 → 꽃이 날아 들어감 → 도감 통통 → 잠깐 머문 뒤 닫힘
const BOOK_IN_MS = 400;
const FLY_MS = 700;
const BOOK_BUMP_MS = 300;
const COLLECT_HOLD_MS = 500;
const COLLECT_TOTAL_MS = BOOK_IN_MS + FLY_MS + BOOK_BUMP_MS + COLLECT_HOLD_MS;

/**
 * 꽃 도감 = 도감 화면의 스티커 다이어리(StickerBook, 212×280)를 절반 크기로.
 * 줄인 크기 106×140 (className 의 w-[106px] h-[140px], 안쪽 left-[-53px] top-[-70px] scale-50 과 같은 값)
 */
const BOOK_WIDTH = 106;
/** 꽃이 도감 안으로 들어갔을 때 크기 */
const FLOWER_END_SCALE = 0.25;

const FLOWER_BOOK = COLLECTION_TABS.find((tab) => tab.id === 'flower');

/** 도감 표지 스티커 순서 (도감 화면과 같이 먼저 피운 순서, 시각이 없으면 맨 뒤) */
const byBloomedAt = (a?: string | null, b?: string | null) => (a ?? '9999').localeCompare(b ?? '9999');

interface LevelUpOverlayProps {
  /** null 이면 닫힘 */
  effect: LevelUpEffect | null;
  onClose: () => void;
}

/**
 * 캐릭터 성장 전체 화면 연출 (마이룸 아이템 사용·놀아주기 뒤).
 * 어두운 배경 → 가운데 성장 애니메이션(만개 뒤 새싹으로 돌아갈 때는 꽃 그림) → 아래 문구 → 버튼.
 * 만개 뒤에는 "새 꽃씨 심기"를 누르면 왼쪽에 꽃 도감이 나오고 꽃이 그 안으로 들어간 뒤 닫힌다.
 * 그림·문구·버튼 자리를 처음부터 잡아 두어서, 나중에 나타나도 그림이 밀리지 않는다.
 */
export default function LevelUpOverlay({ effect, onClose }: LevelUpOverlayProps) {
  return (
    // 버튼이 나오기 전에는 뒤로가기로 닫지 않는다 (연출을 끝까지 보게)
    <Modal visible={effect !== null} transparent animationType="fade" onRequestClose={() => {}} statusBarTranslucent>
      {effect && <OverlayBody effect={effect} onClose={onClose} />}
    </Modal>
  );
}

function OverlayBody({ effect, onClose }: { effect: LevelUpEffect; onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>('playing');

  useEffect(() => {
    const playMs = effect.kind === 'grow' ? GROW_ANIM_DURATION_MS : FLOWER_FADE_MS;
    const toMessage = setTimeout(() => setPhase('message'), playMs);
    const toDone = setTimeout(() => setPhase('done'), playMs + BUTTON_DELAY_MS);
    return () => {
      clearTimeout(toMessage);
      clearTimeout(toDone);
    };
  }, [effect]);

  // 도감에 넣는 연출이 끝나면 닫는다
  useEffect(() => {
    if (phase !== 'collecting') return;
    const toClose = setTimeout(onClose, COLLECT_TOTAL_MS);
    return () => clearTimeout(toClose);
  }, [phase, onClose]);

  const onPressButton = () => {
    if (effect.kind === 'replant') setPhase('collecting');
    else onClose();
  };

  const showMessage = phase === 'message' || phase === 'done';

  return (
    <View className="flex-1 items-center justify-center bg-ink/80 px-8">
      <View
        className="h-[360px] w-full items-center justify-end"
        accessible
        accessibilityRole="image"
        accessibilityLabel={phase === 'collecting' ? '꽃이 도감에 담겼어요' : '마음이 성장'}
      >
        {effect.kind === 'grow' ? (
          // 352×464 캔버스 비율 그대로. 1회 재생 파일이라 끝나면 마지막 프레임에 멈춘다
          <AnimatedImage source={effect.source} autoplay contentFit="contain" className="h-[340px] w-[258px]" />
        ) : (
          <ReplantStage source={effect.flowerImage} collecting={phase === 'collecting'} />
        )}
      </View>

      {/* 문구 자리 (두 줄 설명까지 들어가는 높이) */}
      <View className="mt-6 h-[110px] items-center">
        {showMessage && (
          <Animated.View entering={FadeInDown.duration(400)} exiting={FadeOut.duration(200)}>
            <View className="items-center" accessibilityLiveRegion="polite">
              <Text className="text-center font-noto-bold text-22 text-on-primary" accessibilityRole="header">
                {effect.title}
              </Text>
              <Text className="mt-2 text-center font-noto text-15 text-on-primary/80">{effect.caption}</Text>
            </View>
          </Animated.View>
        )}
      </View>

      {/* 버튼 자리 */}
      <View className="mt-4 h-[52px] w-full">
        {phase === 'done' && (
          <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)}>
            <PrimaryButton label={effect.buttonLabel} onPress={onPressButton} />
          </Animated.View>
        )}
      </View>
    </View>
  );
}

/**
 * 만개 뒤 꽃 그림. collecting 이 되면 왼쪽에 꽃 도감이 나오고, 꽃이 작아지며 도감 안으로 날아간다.
 * 도감은 그림 자리 왼쪽 끝, 꽃과 같은 세로 중심에 있어서 꽃은 가로로만 움직인다.
 */
function ReplantStage({ source, collecting }: { source: ImageSourcePropType; collecting: boolean }) {
  // 그림 자리 너비 (화면 너비에 따라 달라지는 런타임 값) → 꽃 중심에서 도감 중심까지 거리
  const [stageWidth, setStageWidth] = useState(0);
  // 도감 표지에 붙은 꽃 스티커 (만개 때 서버가 이미 등록해서 방금 피운 꽃도 들어 있다)
  const flowers = useFlowerCollection().data;
  const stickers = useMemo<BookSticker[]>(
    () =>
      (flowers?.flowers ?? [])
        .filter((f) => f.collected)
        .sort((a, b) => byBloomedAt(a.bloomedAt, b.bloomedAt))
        .map((f) => ({ kind: 'flower' as const, flowerId: f.flowerId })),
    [flowers],
  );
  // StickerBook 은 캐러셀 위치로 앞표지를 고른다 → 0번 자리에 고정해 늘 앞표지(스티커)를 보여 준다
  const bookPosition = useSharedValue(0);
  const flyX = BOOK_WIDTH / 2 - stageWidth / 2;

  const flight = useSharedValue(0);
  const flowerOpacity = useSharedValue(1);
  const bookScale = useSharedValue(1);

  useEffect(() => {
    if (!collecting) return;
    flight.value = withDelay(BOOK_IN_MS, withTiming(1, { duration: FLY_MS, easing: Easing.inOut(Easing.cubic) }));
    // 도감에 닿을 즈음 사라진다
    flowerOpacity.value = withDelay(BOOK_IN_MS + FLY_MS - 200, withTiming(0, { duration: 200 }));
    // 꽃을 받으면 도감이 한 번 통통
    bookScale.value = withDelay(
      BOOK_IN_MS + FLY_MS,
      withSequence(
        withTiming(1.12, { duration: BOOK_BUMP_MS / 2 }),
        withTiming(1, { duration: BOOK_BUMP_MS / 2 }),
      ),
    );
  }, [collecting, flight, flowerOpacity, bookScale]);

  const flowerStyle = useAnimatedStyle(() => ({
    opacity: flowerOpacity.value,
    transform: [{ translateX: flight.value * flyX }, { scale: 1 - flight.value * (1 - FLOWER_END_SCALE) }],
  }));
  const bookStyle = useAnimatedStyle(() => ({ transform: [{ scale: bookScale.value }] }));

  return (
    <View className="absolute inset-0 items-center justify-end" onLayout={(e) => setStageWidth(e.nativeEvent.layout.width)}>
      {collecting && FLOWER_BOOK && (
        // 꽃(높이 220) 세로 중심에 도감(높이 140) 세로 중심을 맞춘다 → 아래 40
        <View className="absolute bottom-[40px] left-0">
          <Animated.View entering={FadeInLeft.duration(BOOK_IN_MS)} style={bookStyle}>
            <View className="h-[140px] w-[106px]">
              <View className="absolute left-[-53px] top-[-70px] scale-50">
                <StickerBook
                  tab="flower"
                  word={FLOWER_BOOK.bookWord}
                  tilt={FLOWER_BOOK.tilt}
                  stickers={stickers}
                  emblem={source}
                  index={0}
                  position={bookPosition}
                />
              </View>
            </View>
          </Animated.View>
        </View>
      )}

      {/* 애니메이션 값(이동·크기·투명도)은 런타임 값이라 style 로 준다 */}
      <Animated.View entering={FadeIn.duration(FLOWER_FADE_MS)} style={flowerStyle}>
        <FlowerImage source={source} />
      </Animated.View>
    </View>
  );
}

/**
 * 만개 꽃 그림. bloom 레이어는 480 캔버스 위쪽(x 182~296, y 26~180)에만 그려져 있어서
 * 캔버스를 560dp 로 키우고 꽃 영역(약 133×180dp)이 180×220 상자 가운데 오게 옮긴다.
 */
function FlowerImage({ source }: { source: ImageSourcePropType }) {
  return (
    <View className="h-[220px] w-[180px] overflow-hidden">
      <Image source={source} resizeMode="contain" className="absolute left-[-188px] top-[-10px] !h-[560px] !w-[560px]" />
    </View>
  );
}
