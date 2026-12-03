import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { DEFAULT_CHARACTER_LAYERS } from '@/components/character/characterProfile';
import CollectionCard from '@/components/collection/CollectionCard';
import CollectionTabs from '@/components/collection/CollectionTabs';
import {
  countCollectedBySeason,
  filterBySeason,
  formatCount,
  getCollectionTabInfo,
  isCollectionTab,
  toExpressionCard,
  toFlowerCard,
  toSnackCard,
  type CollectionCardModel,
  type CollectionTab,
  type SeasonFilter,
} from '@/components/collection/collectionView';
import SeasonFilterChips from '@/components/collection/SeasonFilterChips';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import { useCharacter } from '@/hooks/useCharacter';
import { useExpressionCollection, useFlowerCollection, useSnackCollection } from '@/hooks/useCollection';
import { colors } from '@/theme';

const COLUMNS = 2;

/** 2개씩 행으로 나눈다. 마지막 행이 모자라면 빈 칸(null)으로 채워 칸 너비를 유지한다 */
function toRows(cards: CollectionCardModel[]): (CollectionCardModel | null)[][] {
  const rows: (CollectionCardModel | null)[][] = [];
  for (let i = 0; i < cards.length; i += COLUMNS) {
    const row: (CollectionCardModel | null)[] = cards.slice(i, i + COLUMNS);
    while (row.length < COLUMNS) row.push(null);
    rows.push(row);
  }
  return rows;
}

/** 지금 탭의 도감 조회 결과를 공용 카드 목록으로 바꾼다 */
function useCollectionCards(tab: CollectionTab) {
  const flowers = useFlowerCollection();
  const expressions = useExpressionCollection();
  const snacks = useSnackCollection();

  if (tab === 'flower') {
    return {
      query: flowers,
      cards: flowers.data?.flowers.map(toFlowerCard) ?? [],
      count: formatCount(flowers.data?.collectedCount, flowers.data?.totalCount),
    };
  }
  if (tab === 'expression') {
    return {
      query: expressions,
      cards: expressions.data?.expressions.map(toExpressionCard) ?? [],
      count: formatCount(expressions.data?.collectedCount, expressions.data?.totalCount),
    };
  }
  return {
    query: snacks,
    cards: snacks.data?.items.map(toSnackCard) ?? [],
    count: formatCount(snacks.data?.collectedCount, snacks.data?.totalCount),
  };
}

// 화면 상세 도감 (도감 메인에서 책을 눌러 진입, 탭 = flower | expression | snack). 시안: design/Collection/Collection_flower.png
// 세 탭이 같은 카드 레이아웃을 쓴다. 시안과 다른 점(요청 반영): 하트·자물쇠·힌트 문구 없음, 계절 칩에 '공통' 추가
// 카드 수가 20개 안팎이라 FlatList 대신 행 단위 map (ScreenContainer 의 ScrollView 안에 중첩 가상화 목록을 두지 않기 위해)
export default function CollectionDetail() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<CollectionTab>(isCollectionTab(params.tab) ? params.tab : 'flower');
  const [seasonFilter, setSeasonFilter] = useState<SeasonFilter>('all');

  const character = useCharacter().data ?? DEFAULT_CHARACTER_LAYERS;
  const { query, cards, count } = useCollectionCards(tab);
  const info = getCollectionTabInfo(tab);
  const hasSeasonFilter = tab !== 'expression';
  const visibleCards = hasSeasonFilter ? filterBySeason(cards, seasonFilter) : cards;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/collection');
  };

  const changeTab = (next: CollectionTab) => {
    setTab(next);
    setSeasonFilter('all');
  };

  return (
    <ScreenContainer>
      <TitleBar
        title={info.title}
        onPressBack={goBack}
        right={<Text className="font-noto-bold text-15 text-primary">{count}</Text>}
      />

      <View className="mt-3">
        <CollectionTabs value={tab} onChange={changeTab} />
      </View>

      {hasSeasonFilter && (
        <View className="mt-4">
          <SeasonFilterChips value={seasonFilter} onChange={setSeasonFilter} counts={countCollectedBySeason(cards)} />
        </View>
      )}

      <View className="mt-4 gap-3">
        {query.isPending ? (
          <ActivityIndicator className="mt-10" color={colors.primary} />
        ) : query.isError ? (
          <Text className="mt-10 text-center font-noto text-14 text-ink-sub">도감을 불러오지 못했어요.</Text>
        ) : visibleCards.length === 0 ? (
          <Text className="mt-10 text-center font-noto text-14 text-ink-sub">이 계절에는 아직 없어요.</Text>
        ) : (
          toRows(visibleCards).map((row) => (
            <View key={row.map((card) => card?.key ?? 'empty').join('|')} className="flex-row gap-3">
              {row.map((card, index) =>
                card ? (
                  <CollectionCard key={card.key} card={card} character={character} />
                ) : (
                  <View key={`empty-${index}`} className="flex-1" />
                ),
              )}
            </View>
          ))
        )}
      </View>
    </ScreenContainer>
  );
}
