import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import CareList from '@/components/home/CareList';
import CharacterCard from '@/components/home/CharacterCard';
import GreetingHeader from '@/components/home/GreetingHeader';
import PointSummary from '@/components/home/PointSummary';
import WeekCard from '@/components/home/WeekCard';
import { DEFAULT_CHARACTER_LAYERS } from '@/components/character/characterProfile';
import ScreenContainer from '@/components/layout/ScreenContainer';
import { useCharacter } from '@/hooks/useCharacter';
import { usePointSummary } from '@/hooks/usePoints';
import { careItems, homeUser, initialCompletedCareIds, weekDays } from '@/mocks/home';

// 화면-03 홈
export default function Home() {
  const pointBalance = usePointSummary().data?.pointBalance ?? null;
  const character = useCharacter().data;
  const [completedIds, setCompletedIds] = useState<ReadonlySet<string>>(() => new Set(initialCompletedCareIds));

  const todayPoints = useMemo(
    () => careItems.reduce((sum, item) => (completedIds.has(item.id) ? sum + item.points : sum), 0),
    [completedIds],
  );

  const toggleCare = (id: string) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <ScreenContainer>
      <GreetingHeader
        nickname={homeUser.nickname}
        hasUnreadNotification={homeUser.hasUnreadNotification}
        onPressProfile={() => router.push('/mypage')}
        onPressNotification={() => router.push('/alarm')}
      />
      <View className="h-4" />
      <CharacterCard
        characterName={character?.title ?? null}
        totalPoints={pointBalance}
        character={character ?? DEFAULT_CHARACTER_LAYERS}
        // TODO: "마음이와 대화하기" CTA → 상담 대화 화면 연결
      />
      <View className="h-4" />
      <WeekCard days={weekDays} daysTogether={homeUser.daysTogether} />
      <View className="h-5" />
      <CareList
        items={careItems}
        completedIds={completedIds}
        onToggle={toggleCare}
        onPressViewAll={() => router.push('/mission')}
      />
      <View className="h-2.5" />
      <PointSummary todayPoints={todayPoints} onPressMyPoints={() => router.push('/points')} />
    </ScreenContainer>
  );
}
