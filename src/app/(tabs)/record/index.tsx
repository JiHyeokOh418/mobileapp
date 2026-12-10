import { router } from 'expo-router';
import { View } from 'react-native';

import { DEFAULT_CHARACTER_NAME } from '@/components/character/characterProfile';
import ScreenContainer from '@/components/layout/ScreenContainer';
import NotebookCard from '@/components/record/NotebookCard';
import RecordShelfHeader from '@/components/record/RecordShelfHeader';
import { recordBooks } from '@/constants/record';
import { useCharacter } from '@/hooks/useCharacter';
import { useRecordSummary } from '@/hooks/useRecordSummary';
import { todayEmotionHref } from '@/lib/navigation';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

// 화면-08 기록 탭: 책등 선반 머리 + 노트 책장 2×2 (마음 날씨 / 수면 / 일기 / 캘린더)
// 머리 영역만 RecordShelfHeader 로 나눠 두어, 큰 날짜 안(1안)으로 바꿀 때 이 컴포넌트만 바꾸면 된다
export default function Record() {
  const { status, doneCount, totalCount } = useRecordSummary();
  const characterName = useCharacter().data?.name ?? DEFAULT_CHARACTER_NAME;

  const now = new Date();
  const dateText = `${now.getMonth() + 1}월 ${now.getDate()}일 (${WEEKDAYS[now.getDay()]})`;
  const nameTag = `${characterName} · ${now.getFullYear()}`;
  const rows = [recordBooks.slice(0, 2), recordBooks.slice(2, 4)];

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.navigate('/home');
  };

  return (
    // 머리 영역 크림색이 상태바 뒤까지 이어지도록 화면 배경을 크림색으로 둔다
    <ScreenContainer className="bg-record-header" contentClassName="pb-0">
      <RecordShelfHeader dateText={dateText} doneCount={doneCount} totalCount={totalCount} onPressBack={handleBack} />

      {/* 노트 책장: 흰 판이 화면 아래 끝까지 */}
      <View className="-mx-4 flex-1 gap-5 bg-surface px-[22px] pb-6 pt-6">
        {rows.map((row) => (
          <View key={row[0].id} className="flex-row gap-[22px]">
            {row.map((book) => (
              <NotebookCard
                key={book.id}
                book={book}
                status={status[book.id]}
                nameTag={nameTag}
                onPress={() => router.push(book.id === 'mood' ? todayEmotionHref() : book.href)}
              />
            ))}
          </View>
        ))}
      </View>
    </ScreenContainer>
  );
}
