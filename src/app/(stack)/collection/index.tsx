import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import PageDots from '@/components/auth/PageDots';
import { DEFAULT_CHARACTER_NAME } from '@/components/character/characterProfile';
import BookCover from '@/components/collection/BookCover';
import { COLLECTION_TABS, formatCount, type CollectionTab } from '@/components/collection/collectionView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import { useCharacter } from '@/hooks/useCharacter';
import { useExpressionCollection, useFlowerCollection, useSnackCollection } from '@/hooks/useCollection';
import { layout } from '@/theme';

const { bookGap, bookPeek } = layout.collection;
/** ScreenContainer 좌우 여백 (px-4) */
const SCREEN_PADDING_X = 16;

// 화면 마음 도감 (마이룸 도감 버튼에서 진입). 시안: design/Collection/Collection_main.png
// 시안과 다른 점(요청 반영): 표지 ⋮ 버튼·하단 "도감 펼치기"·획득 현황 요약 제거, 책을 더 크게, 책을 누르면 상세로 이동
export default function CollectionMain() {
  const { width: screenWidth } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);

  const characterName = useCharacter().data?.name ?? DEFAULT_CHARACTER_NAME;
  const flowers = useFlowerCollection().data;
  const expressions = useExpressionCollection().data;
  const snacks = useSnackCollection().data;

  const countText: Record<CollectionTab, string> = {
    flower: formatCount(flowers?.collectedCount, flowers?.totalCount),
    expression: formatCount(expressions?.collectedCount, expressions?.totalCount),
    snack: formatCount(snacks?.collectedCount, snacks?.totalCount),
  };

  // 책 한 권 + 간격 + 오른쪽에 다음 책이 살짝 보이도록
  const bookWidth = screenWidth - SCREEN_PADDING_X - bookGap - bookPeek;
  const snapInterval = bookWidth + bookGap;
  // 마지막 책도 왼쪽 여백에 맞춰 멈추도록 오른쪽 여백을 남긴다
  const trailingPadding = screenWidth - SCREEN_PADDING_X - bookWidth;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/my');
  };

  const onScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / snapInterval);
    setActiveIndex(Math.min(Math.max(index, 0), COLLECTION_TABS.length - 1));
  };

  const openDetail = (tab: CollectionTab) => router.push({ pathname: '/collection/[tab]', params: { tab } });

  return (
    <ScreenContainer>
      <TitleBar title="마음 도감" onPressBack={goBack} />

      <View className="flex-1 justify-center py-6">
        {/* 화면 가장자리까지 넓혀서 다음 책이 화면 끝에서 잘려 보이게 */}
        <View className="-mx-4">
          <FlatList
            horizontal
            data={COLLECTION_TABS}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            overScrollMode="never"
            snapToInterval={snapInterval}
            decelerationRate="fast"
            disableIntervalMomentum
            onMomentumScrollEnd={onScrollEnd}
            contentContainerClassName="pl-4"
            // 간격·오른쪽 여백은 화면 너비로 계산되는 런타임 값
            contentContainerStyle={{ gap: bookGap, paddingRight: trailingPadding }}
            renderItem={({ item }) => (
              <BookCover
                info={item}
                characterName={characterName}
                countText={countText[item.id]}
                width={bookWidth}
                onPress={() => openDetail(item.id)}
              />
            )}
          />
        </View>

        <View className="mt-5">
          <PageDots count={COLLECTION_TABS.length} activeIndex={activeIndex} />
        </View>
      </View>
    </ScreenContainer>
  );
}
