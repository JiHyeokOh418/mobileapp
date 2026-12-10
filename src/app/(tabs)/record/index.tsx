import { router } from 'expo-router';
import { View } from 'react-native';

import ScreenContainer from '@/components/layout/ScreenContainer';
import NotebookCard from '@/components/record/NotebookCard';
import RecordSkyHeader from '@/components/record/RecordSkyHeader';
import type { HomeSceneId } from '@/constants/homeScene';
import { scoreToWeather } from '@/constants/mypage';
import { recordBooks } from '@/constants/record';
import { useTodayMood } from '@/hooks/useRecord';
import { useRecordSummary } from '@/hooks/useRecordSummary';
import { todayEmotionHref } from '@/lib/navigation';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

// 화면-08 기록 탭: 오늘 마음 날씨 하늘 띠(홈과 같은 장면) + 노트 책장 2×2 (마음 날씨 / 수면 / 일기 / 캘린더)
// 예전 책등 선반 머리(RecordShelfHeader)는 노트에 자리를 더 주려고 하늘 띠(RecordSkyHeader)로 바꿨다
export default function Record() {
  const { status, doneCount, totalCount } = useRecordSummary();
  // 오늘 마음 기록 → 하늘 띠 날씨 (기록이 없으면 새벽 하늘). 같은 캐시 키라 요약과 함께 다시 불러온다
  const todayMood = useTodayMood().data;
  const sceneId: HomeSceneId = todayMood ? scoreToWeather(todayMood.moodScore).id : 'none';

  const now = new Date();
  const dateText = `${now.getMonth() + 1}월 ${now.getDate()}일 (${WEEKDAYS[now.getDay()]})`;
  const rows = [recordBooks.slice(0, 2), recordBooks.slice(2, 4)];

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.navigate('/home');
  };

  return (
    <ScreenContainer contentClassName="pb-6">
      <RecordSkyHeader
        sceneId={sceneId}
        dateText={dateText}
        doneCount={doneCount}
        totalCount={totalCount}
        onPressBack={handleBack}
      />

      {/* 노트 책장: 크림 배경 위에 노트 네 권 */}
      <View className="mt-1.5 gap-4 px-1.5">
        {rows.map((row) => (
          <View key={row[0].id} className="flex-row gap-4">
            {row.map((book) => (
              <NotebookCard
                key={book.id}
                book={book}
                status={status[book.id]}
                onPress={() => router.push(book.id === 'mood' ? todayEmotionHref() : book.href)}
              />
            ))}
          </View>
        ))}
      </View>
    </ScreenContainer>
  );
}
