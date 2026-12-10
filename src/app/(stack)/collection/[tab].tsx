import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { DEFAULT_CHARACTER_LAYERS } from '@/components/character/characterProfile';
import CollectionCard from '@/components/collection/CollectionCard';
import CollectionSkyHeader from '@/components/collection/CollectionSkyHeader';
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
  type CollectionTab,
  type SeasonFilter,
} from '@/components/collection/collectionView';
import SeasonFilterChips from '@/components/collection/SeasonFilterChips';
import { BOOK_TONE } from '@/components/collection/StickerBook';
import ScreenContainer from '@/components/layout/ScreenContainer';
import type { HomeSceneId } from '@/constants/homeScene';
import { scoreToWeather } from '@/constants/mypage';
import { useCharacter } from '@/hooks/useCharacter';
import { useExpressionCollection, useFlowerCollection, useSnackCollection } from '@/hooks/useCollection';
import { useTodayMood } from '@/hooks/useRecord';
import { colors } from '@/theme';
import { goBack } from '@/lib/navigation';
import { toRows } from '@/lib/utils';

const COLUMNS = 2;
/** 하늘 띠 높이 (상태바 제외). 탭 줄이 띠 아래쪽에 겹쳐 올라온다 */
const SKY_BAND_HEIGHT = 116;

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
  // 오늘 마음 기록 → 하늘 띠 날씨 (기록이 없으면 새벽 하늘). 홈·기록 탭과 같은 장면
  const todayMood = useTodayMood().data;
  const sceneId: HomeSceneId = todayMood ? scoreToWeather(todayMood.moodScore).id : 'none';
  const { query, cards, count } = useCollectionCards(tab);
  const info = getCollectionTabInfo(tab);
  const hasSeasonFilter = tab !== 'expression';
  const visibleCards = hasSeasonFilter ? filterBySeason(cards, seasonFilter) : cards;
  // '4 / 19' → 모은 수만 책 색으로
  const [collectedText, totalText] = count.split(' / ');

  const changeTab = (next: CollectionTab) => {
    setTab(next);
    setSeasonFilter('all');
  };

  return (
    <ScreenContainer>
      <CollectionSkyHeader
        sceneId={sceneId}
        bandHeight={SKY_BAND_HEIGHT}
        onPressBack={() => goBack('/collection')}
        center={
          <Text className="font-noto-bold text-18 text-home-sky-ink" accessibilityRole="header">
            {info.title}
          </Text>
        }
        right={
          <View className="h-[30px] flex-row items-center rounded-full border border-glass-line bg-chip px-3">
            <Text className="font-noto-bold text-12 text-home-sky-ink">
              모은 {info.unitLabel} <Text className={BOOK_TONE[tab].ink}>{collectedText}</Text> / {totalText}
            </Text>
          </View>
        }
      />

      {/* 탭 줄은 하늘 띠 아래쪽에 겹쳐 올라온다 (테두리 없는 투명한 줄) */}
      <View className="-mt-[22px]">
        <CollectionTabs value={tab} onChange={changeTab} />
      </View>

      {hasSeasonFilter && (
        <View className="mt-3.5">
          <SeasonFilterChips tab={tab} value={seasonFilter} onChange={setSeasonFilter} counts={countCollectedBySeason(cards)} />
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
          toRows(visibleCards, COLUMNS).map((row) => (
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
