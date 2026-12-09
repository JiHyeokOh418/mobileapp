import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { CHARACTER_FLOWERS, getCharacterLayers } from '@/components/character/characterAssets';
import { DEFAULT_CHARACTER_LAYERS, DEFAULT_CHARACTER_NAME } from '@/components/character/characterProfile';
import CollectionGoalCard from '@/components/collection/CollectionGoalCard';
import { getFaceGoal, getFlowerGoal, getSnackGoal } from '@/components/collection/collectionGoal';
import StickerBook, { BOOK_HEIGHT, BOOK_TONE, BOOK_WIDTH, type BookSticker } from '@/components/collection/StickerBook';
import { COLLECTION_TABS, type CollectionTab, type CollectionTabInfo } from '@/components/collection/collectionView';
import { emojiSource } from '@/components/common/Emoji';
import { getItemImage } from '@/components/item/itemAssets';
import RoundIconButton from '@/components/layout/RoundIconButton';
import ScreenContainer from '@/components/layout/ScreenContainer';
import { useCharacter } from '@/hooks/useCharacter';
import { useExpressionCollection, useFlowerCollection, useSnackCollection } from '@/hooks/useCollection';
import { useShopQuery } from '@/hooks/useShop';
import { cn } from '@/lib/utils';

/** 옆 책: 가운데 책 뒤로 작게 겹쳐 보이도록 줄이고 안쪽으로 당기는 정도 */
const SIDE_SCALE = 0.6;
const SIDE_SHIFT = 0.3;

/** 먼저 모은 순서 (시각이 없으면 맨 뒤) */
const byTime = (a?: string | null, b?: string | null) => (a ?? '9999').localeCompare(b ?? '9999');

/** 캐러셀 한 칸: 가운데에서 멀어질수록 작아지고 가운데 책 뒤로 들어간다 */
function CarouselItem({ index, position, children }: { index: number; position: SharedValue<number>; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const d = position.value - index;
    return {
      zIndex: Math.round(10 - Math.abs(d) * 5),
      transform: [
        { translateX: interpolate(d, [-1, 0, 1], [-BOOK_WIDTH * SIDE_SHIFT, 0, BOOK_WIDTH * SIDE_SHIFT], 'clamp') },
        { translateY: interpolate(Math.abs(d), [0, 1], [0, 24], 'clamp') },
        { scale: interpolate(Math.abs(d), [0, 1], [1, SIDE_SCALE], 'clamp') },
      ],
    };
  });
  return <Animated.View style={[{ width: BOOK_WIDTH, height: BOOK_HEIGHT + 40, alignItems: 'center', justifyContent: 'center' }, style]}>{children}</Animated.View>;
}

// 화면 마음 도감 (마이룸 도감 버튼에서 진입). 스티커 다이어리 3권(꽃 도감·표정 앨범·간식 도감)을 옆으로 넘겨 본다.
// 모은 것이 표지에 스티커로 하나씩 붙고, 버튼으로 상세 도감(/collection/[tab])을 연다.
export default function CollectionMain() {
  const { width: screenWidth } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);

  const character = useCharacter().data;
  const characterName = character?.name ?? DEFAULT_CHARACTER_NAME;
  const flowers = useFlowerCollection().data;
  const expressions = useExpressionCollection().data;
  const snacks = useSnackCollection().data;
  // 간식 카드: 이번 계절·가격·해금 레벨·내 포인트
  const shop = useShopQuery().data;

  /** 도감별 [모은 수, 전체 수] */
  const counts: Record<CollectionTab, [number, number] | null> = {
    flower: flowers ? [flowers.collectedCount, flowers.totalCount] : null,
    expression: expressions ? [expressions.collectedCount, expressions.totalCount] : null,
    snack: snacks ? [snacks.collectedCount, snacks.totalCount] : null,
  };

  /** 표지 스티커: 먼저 모은 순서대로 */
  const stickers = useMemo<Record<CollectionTab, BookSticker[]>>(() => {
    const level = character?.level ?? DEFAULT_CHARACTER_LAYERS.level;
    const flowerId = character?.flowerId ?? null;
    return {
      flower: (flowers?.flowers ?? [])
        .filter((f) => f.collected)
        .sort((a, b) => byTime(a.bloomedAt, b.bloomedAt))
        .map((f) => ({ kind: 'flower' as const, flowerId: f.flowerId })),
      expression: (expressions?.expressions ?? [])
        .filter((e) => e.collected)
        .sort((a, b) => byTime(a.firstSeenAt, b.firstSeenAt))
        .map((e) => ({ kind: 'expression' as const, expressionId: e.expressionId, level, flowerId })),
      // 간식 이미지는 아직 32px 목업이라 정식 에셋이 오면 자연스럽게 선명해진다
      snack: (snacks?.items ?? [])
        .filter((s) => s.collected)
        .sort((a, b) => byTime(a.acquiredAt, b.acquiredAt))
        .flatMap((s) => {
          const source = getItemImage(s.itemId);
          return source ? [{ kind: 'image' as const, source }] : [];
        }),
    };
  }, [character?.level, character?.flowerId, flowers, expressions, snacks]);

  /** 옆에 있을 때 음각으로 찍히는 그림 */
  const emblems: Record<CollectionTab, ReturnType<typeof emojiSource>> = {
    flower: CHARACTER_FLOWERS[0].bloom,
    expression: getCharacterLayers(DEFAULT_CHARACTER_LAYERS).body,
    snack: emojiSource('cookie'),
  };

  // 스크롤 위치를 "몇 번째 책인지"(0~2, 소수) 로 바꿔 둔다 → 책 크기·표지 전환에 쓴다
  const position = useSharedValue(0);
  const shownIndex = useSharedValue(0);
  const lastIndex = COLLECTION_TABS.length - 1;
  const onScroll = useAnimatedScrollHandler((event) => {
    position.value = event.contentOffset.x / BOOK_WIDTH;
    // 손을 떼고 멈출 때까지 기다리지 않고, 책이 반쯤 넘어간 순간 바로 이름·카드·버튼·겹침 순서를 바꾼다
    // (멈춘 뒤에 한꺼번에 바뀌면 뚝 끊겨 보인다)
    const next = Math.min(Math.max(Math.round(position.value), 0), lastIndex);
    if (next !== shownIndex.value) {
      shownIndex.value = next;
      scheduleOnRN(setActiveIndex, next);
    }
  });
  const sidePadding = (screenWidth - BOOK_WIDTH) / 2;

  const active: CollectionTabInfo = COLLECTION_TABS[activeIndex];
  const prev = COLLECTION_TABS[activeIndex - 1];
  const next = COLLECTION_TABS[activeIndex + 1];
  const activeCount = counts[active.id];
  const goal =
    active.id === 'flower'
      ? getFlowerGoal(character, flowers)
      : active.id === 'expression'
        ? getFaceGoal(character, expressions)
        : getSnackGoal(shop, snacks);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/my');
  };
  const openDetail = (tab: CollectionTab) => router.push({ pathname: '/collection/[tab]', params: { tab } });

  const sideLabel = (info?: CollectionTabInfo) =>
    info ? (
      <View className="w-[70px] items-center opacity-55">
        <Text className="font-noto-bold text-15 text-ink">{info.bookTitle}</Text>
        <Text className="font-noto text-12 text-ink-sub">{counts[info.id] ? `${counts[info.id]![0]} / ${counts[info.id]![1]}` : '-'}</Text>
      </View>
    ) : (
      <View className="w-[70px]" />
    );

  return (
    <ScreenContainer className="bg-surface">
      {/* 머리: 뒤로가기 + 가운데 "MY JOURNAL / —— 마음 도감 ——" */}
      <View className="h-[60px] justify-center">
        <RoundIconButton icon="chevron-back" accessibilityLabel="뒤로가기" onPress={goBack} />
        <View className="absolute inset-x-0 items-center" pointerEvents="none">
          <Text className="font-noto-bold text-12 tracking-[2px] text-tab-inactive">MY JOURNAL</Text>
          <View className="mt-0.5 flex-row items-center gap-2.5">
            <View className="h-[1.5px] w-[34px] bg-tab-inactive" />
            <Text className="font-noto-bold text-18 text-ink" accessibilityRole="header">
              마음 도감
            </Text>
            <View className="h-[1.5px] w-[34px] bg-tab-inactive" />
          </View>
        </View>
      </View>

      {/* 스티커 다이어리 캐러셀 (화면 가장자리까지) */}
      <View className="-mx-4 mt-10">
        {/* 책이 3권뿐이라 FlatList 대신 ScrollView: 가운데 책이 옆 책 위에 오도록 칸마다 zIndex 를 줄 수 있다 */}
        <Animated.ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          overScrollMode="never"
          snapToInterval={BOOK_WIDTH}
          decelerationRate="fast"
          disableIntervalMomentum
          onScroll={onScroll}
          scrollEventThrottle={16}
          // 가운데 정렬 여백은 화면 너비로 계산되는 런타임 값
          contentContainerStyle={{ paddingHorizontal: sidePadding }}
        >
          {COLLECTION_TABS.map((item, index) => (
            <View key={item.id} style={{ zIndex: index === activeIndex ? 2 : 1 }}>
              <CarouselItem index={index} position={position}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${characterName}의 ${item.title}`}
                  accessibilityHint="상세 도감을 열어요"
                  onPress={() => openDetail(item.id)}
                  className="ios:shadow-card android:elevation-card"
                >
                  <StickerBook
                    tab={item.id}
                    word={item.bookWord}
                    tilt={item.tilt}
                    stickers={stickers[item.id]}
                    emblem={emblems[item.id]}
                    index={index}
                    position={position}
                  />
                </Pressable>
              </CarouselItem>
            </View>
          ))}
        </Animated.ScrollView>
      </View>

      {/* 책 이름: 가운데 = 지금 책, 양옆 = 이전·다음 책 (흐리게) */}
      <View className="mt-4 flex-row items-start justify-between px-3">
        <View className="mt-2">{sideLabel(prev)}</View>
        <View className="items-center">
          <Text className="font-noto-bold text-18 text-ink">{active.bookTitle}</Text>
          <Text className="font-noto text-13 text-ink-sub">
            {activeCount && activeCount[0] === 0 ? `아직 모은 ${active.unitLabel}이 없어요` : `${characterName}의 ${active.title}`}
          </Text>
        </View>
        <View className="mt-2">{sideLabel(next)}</View>
      </View>

      <View className="mt-4 flex-row justify-center gap-1.5">
        {COLLECTION_TABS.map((tab, i) => (
          <View key={tab.id} className={cn('h-1.5 rounded-full', i === activeIndex ? cn('w-[18px]', BOOK_TONE[tab.id].cover) : 'w-1.5 bg-line')} />
        ))}
      </View>

      {/* 지금 키우는 꽃 / 오늘의 표정 / 이번 계절 간식: 무엇을 하면 무엇을 얻는지 알려 준다 */}
      <View className="mt-6">{goal && <CollectionGoalCard tab={active.id} goal={goal} />}</View>
      <View className="flex-1" />

      <Pressable
        accessibilityRole="button"
        onPress={() => openDetail(active.id)}
        className={cn('mb-2 mt-6 h-[52px] flex-row items-center justify-center gap-1 rounded-item active:opacity-85', BOOK_TONE[active.id].button)}
      >
        <Text className="font-noto-bold text-15 text-on-primary">{active.title} 펼쳐 보기</Text>
        <Text className="font-noto-bold text-16 text-on-primary">›</Text>
      </Pressable>
    </ScreenContainer>
  );
}
