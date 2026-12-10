import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';

import type { Diary } from '@/apis/record.api';
import { DEFAULT_CHARACTER_NAME } from '@/components/character/characterProfile';
import Emoji from '@/components/common/Emoji';
import { SectionHeader } from '@/components/common/ListRow';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import RecordNoteBand from '@/components/record/RecordNoteBand';
import { scoreToWeather } from '@/constants/mypage';
import { useCharacter } from '@/hooks/useCharacter';
import { useDiaryMonth, useMonthReflection } from '@/hooks/useRecord';
import { goBack } from '@/lib/navigation';
import { formatDate, toDateKey, toMonthKey, weekDateKeys } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

const WEEKDAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'];

const openDiary = (date: string) => router.push({ pathname: '/record/diary/[date]', params: { date } });

/** 일기 카드: 날짜 + 그날 마음 날씨 칩(기분 기록 moodScore) + 본문 1줄 */
function DiaryCard({ diary, today, moodScore }: { diary: Diary; today: string; moodScore: number | null }) {
  const title = `${formatDate(diary.diaryDate)}${diary.diaryDate === today ? ' · 오늘' : ''}`;
  const weather = moodScore == null ? null : scoreToWeather(moodScore);
  // 맑은 쪽(구름 조금~화창)은 크림, 흐린 쪽은 연파랑
  const warm = moodScore != null && moodScore >= 3;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, weather?.label, diary.content].filter(Boolean).join(', ')}
      onPress={() => openDiary(diary.diaryDate)}
      className="gap-2 rounded-card border border-line bg-surface p-4 active:opacity-80"
    >
      <View className="flex-row items-center gap-2">
        <Text className="flex-1 font-noto-bold text-15 text-ink">{title}</Text>
        {weather && (
          <View className={cn('h-6 flex-row items-center gap-1 rounded-full px-2.5', warm ? 'bg-tag-normal-bg' : 'bg-soft-blue')}>
            <Image source={weather.image} style={{ width: 14, height: 14 }} resizeMode="contain" />
            <Text className={cn('font-noto-bold text-12', warm ? 'text-tag-normal' : 'text-accent-blue')}>{weather.label}</Text>
          </View>
        )}
        <Ionicons name="chevron-forward" size={16} color={colors['ink-faint']} />
      </View>
      <Text className="font-noto text-14 leading-[20px] text-ink-sub" numberOfLines={1}>
        {diary.content}
      </Text>
    </Pressable>
  );
}

// 11 마음 일기 목록 (기록 탭 안, 2뎁스라 탭바 없음): 이번 달 일기 (GET /diaries?month=)
export default function DiaryList() {
  const today = toDateKey(new Date());
  const month = toMonthKey(today);
  const weekKeys = weekDateKeys(today);
  const weekStartMonth = toMonthKey(weekKeys[0]);

  const diaries = useDiaryMonth(month);
  // 이번 주가 지난달에 걸치면 지난달 일기도 본다
  const prevDiaries = useDiaryMonth(weekStartMonth);
  // 날씨 칩: 그날 기분 기록의 moodScore (없으면 칩 없음)
  const reflection = useMonthReflection(month).data;
  const characterName = useCharacter().data?.name ?? DEFAULT_CHARACTER_NAME;
  const nameTag = `${characterName} · ${new Date().getFullYear()}`;

  const items = diaries.data?.items ?? [];
  const written = new Set([...items, ...(prevDiaries.data?.items ?? [])].map((d) => d.diaryDate));
  const weekWritten = weekKeys.map((d) => written.has(d));
  const scoreByDate = new Map(reflection?.days.map((d) => [d.day, d.moodScore]));

  let list;
  if (diaries.isPending) list = <LoadingView />;
  else if (diaries.isError) list = <ErrorView onRetry={() => diaries.refetch()} />;
  else if (items.length === 0)
    list = (
      <View className="mt-2 items-center gap-2.5 rounded-card border border-line bg-surface py-5">
        <Emoji name="pencil" size={56} />
        <Text className="font-noto text-14 text-ink-sub">한 줄만 써도 충분해요</Text>
      </View>
    );
  else
    list = (
      <View className="mt-2 gap-2">
        {items.map((d) => (
          <DiaryCard key={d.diaryId} diary={d} today={today} moodScore={scoreByDate.get(d.diaryDate) ?? null} />
        ))}
      </View>
    );

  return (
    <ScreenContainer>
      <TitleBar
        title="마음 일기"
        onPressBack={() => goBack('/record')}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={written.has(today) ? '오늘 일기 보기' : '오늘 일기 쓰기'}
            onPress={() => openDiary(today)}
            className="h-11 w-11 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
          >
            <Emoji name="pencil" size={24} />
          </Pressable>
        }
      />
      <RecordNoteBand id="diary" tag="마음 일기 노트" sub="한 줄씩 남기는 나의 이야기" nameTag={nameTag} />

      {/* 이번 주 기록: 쓴 날은 연두 동그라미 + 연필, 오늘은 테두리 */}
      <View className="mt-4">
        <SectionHeader
          title="이번 주 기록"
          caption="일기를 쓴 날에 표시돼요"
          right={<Text className="font-noto-bold text-13 text-book-diary-ink">{weekWritten.filter(Boolean).length}일 작성</Text>}
        />
      </View>
      <View className="mt-2 flex-row rounded-card border border-record-shelf bg-record-header px-2.5 py-3.5">
        {weekKeys.map((date, i) => {
          const isToday = date === today;
          const isWritten = weekWritten[i];
          return (
            <View
              key={date}
              className="flex-1 items-center gap-1.5"
              accessible
              accessibilityLabel={`${WEEKDAY_LABELS[i]}요일 ${isWritten ? '작성함' : '작성 안 함'}${isToday ? ', 오늘' : ''}`}
            >
              <Text className={cn('text-12', isToday ? 'font-noto-bold text-book-diary-ink' : 'font-noto text-ink-sub')}>
                {WEEKDAY_LABELS[i]}
              </Text>
              <View
                className={cn(
                  'h-8 w-8 items-center justify-center rounded-full',
                  isWritten ? 'bg-book-diary' : isToday ? 'border-2 border-book-diary-spine bg-surface' : 'bg-fill',
                )}
              >
                {isWritten && <Emoji name="pencil" size={18} />}
              </View>
            </View>
          );
        })}
      </View>

      {/* 이번 달 일기 (지난 달은 캘린더에서 날짜로 본다) */}
      <View className="mt-4">
        <SectionHeader title="이번 달 일기" caption={`${Number(month.slice(5))}월에 쓴 일기 ${items.length}편`} />
      </View>
      {list}
    </ScreenContainer>
  );
}
