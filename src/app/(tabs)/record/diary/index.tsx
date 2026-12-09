import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';

import type { Diary } from '@/apis/record.api';
import { EmptyView, ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import { MYPAGE_IMAGES } from '@/constants/mypage';
import { useMypageSummary } from '@/hooks/useMypage';
import { useDiaryMonth, useMonthReflection } from '@/hooks/useRecord';
import { goBack } from '@/lib/navigation';
import { formatDate, toDateKey, toMonthKey, weekDateKeys } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

const WEEKDAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'];

/** 배지 색: 편안한 마음은 민트, 그 밖은 노랑 (디자인의 평온/보통 두 색) */
const CALM_TAGS = new Set(['평온', '기쁨', '감사', '설렘', '뿌듯함']);
const tagTone = (tag: string) =>
  CALM_TAGS.has(tag) ? 'bg-tag-calm-bg text-tag-calm' : 'bg-tag-normal-bg text-tag-normal';

const openDiary = (date: string) => router.push({ pathname: '/record/diary/[date]', params: { date } });

function DiaryCard({ diary, today, tag }: { diary: Diary; today: string; tag: string | null }) {
  const title = `${formatDate(diary.diaryDate)}${diary.diaryDate === today ? ' · 오늘' : ''}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, tag, diary.content].filter(Boolean).join(', ')}
      onPress={() => openDiary(diary.diaryDate)}
      className="h-[91px] rounded-card-lg border border-line bg-surface pl-[18px] pr-4 pt-3 active:opacity-80"
    >
      <View className="flex-row items-center justify-between">
        <Text className="font-noto-bold text-14 text-ink">{title}</Text>
        {tag && (
          <Text className={cn('overflow-hidden rounded-lg px-3 py-0.5 font-noto-bold text-12', tagTone(tag))}>{tag}</Text>
        )}
      </View>
      <View className="mt-2 flex-row items-center gap-2">
        <Text className="flex-1 font-noto text-14 leading-[19px] text-ink-sub" numberOfLines={2}>
          {diary.content}
        </Text>
        <Ionicons name="chevron-forward" size={20} color={colors['ink-sub']} />
      </View>
    </Pressable>
  );
}

// 11 마음 일기 목록 (기록 탭 안, 탭바 유지): 이번 달 일기 (GET /diaries?month=)
export default function DiaryList() {
  const today = toDateKey(new Date());
  const month = toMonthKey(today);
  const weekKeys = weekDateKeys(today);
  const weekStartMonth = toMonthKey(weekKeys[0]);

  const diaries = useDiaryMonth(month);
  // 이번 주가 지난달에 걸치면 지난달 일기도 본다
  const prevDiaries = useDiaryMonth(weekStartMonth);
  // 감정 배지: 그날 기분 기록의 moodTag (없으면 배지 없음)
  const tags = useMonthReflection(month).data;
  const nickname = useMypageSummary().data?.profile.nickname;

  const items = diaries.data?.items ?? [];
  const written = new Set([...items, ...(prevDiaries.data?.items ?? [])].map((d) => d.diaryDate));
  const weekWritten = weekKeys.map((d) => written.has(d));
  const tagByDate = new Map(tags?.days.map((d) => [d.day, d.moodTag]));

  let list;
  if (diaries.isPending) list = <LoadingView />;
  else if (diaries.isError) list = <ErrorView onRetry={() => diaries.refetch()} />;
  else if (items.length === 0) list = <EmptyView message="이번 달에 쓴 일기가 아직 없어요" />;
  else
    list = (
      <View className="mt-3 gap-[13px]">
        {items.map((d) => (
          <DiaryCard key={d.diaryId} diary={d} today={today} tag={tagByDate.get(d.diaryDate) ?? null} />
        ))}
      </View>
    );

  return (
    <ScreenContainer contentClassName="px-5">
      <TitleBar
        title="마음 일기"
        onPressBack={() => goBack('/record')}
        rightAction={{ icon: 'pencil-outline', accessibilityLabel: '오늘 일기 쓰기', onPress: () => openDiary(today) }}
      />

      {/* 말풍선 + 오늘 일기 쓰기 */}
      <View className="mt-4 rounded-sheet border border-line bg-surface px-[17px] pb-[17px] pt-[18px]">
        <View className="flex-row items-center gap-5">
          <Image
            source={MYPAGE_IMAGES.faceAvatarCircle}
            style={{ width: 56, height: 56, borderRadius: 28 }}
            accessibilityLabel="마음이"
          />
          <View className="flex-1 rounded-card bg-fill px-3.5 py-2.5">
            {/* 말풍선 꼬리 */}
            <View className="absolute -left-1.5 top-[22px] h-3 w-3 rotate-45 bg-fill" />
            <Text className="font-noto-bold text-15 text-ink">
              {nickname ? `${nickname}님, ` : ''}오늘 마음은 어땠어요?
            </Text>
            <Text className="mt-0.5 font-noto text-12 text-ink-sub">한 줄만 써도 충분해요</Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => openDiary(today)}
          className="mt-3.5 h-[46px] flex-row items-center justify-center gap-2 rounded-card bg-primary active:opacity-80"
        >
          <Ionicons name="pencil-outline" size={18} color={colors['on-primary']} />
          <Text className="font-noto-bold text-16 text-on-primary">{written.has(today) ? '오늘 일기 보기' : '오늘 일기 쓰기'}</Text>
        </Pressable>
      </View>

      {/* 이번 주 기록 */}
      <View className="mt-3 rounded-sheet border border-line bg-surface px-[18px] pb-3 pt-3.5">
        <View className="flex-row items-center justify-between">
          <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
            이번 주 기록
          </Text>
          <Text className="font-noto-bold text-13 text-primary">{weekWritten.filter(Boolean).length}일 작성</Text>
        </View>
        <View className="mt-3.5 flex-row justify-between px-1">
          {weekKeys.map((date, i) => {
            const isToday = date === today;
            const isWritten = weekWritten[i];
            return (
              <View
                key={date}
                className="items-center gap-1.5"
                accessible
                accessibilityLabel={`${WEEKDAY_LABELS[i]}요일 ${isWritten ? '작성함' : '작성 안 함'}${isToday ? ', 오늘' : ''}`}
              >
                <View
                  className={cn(
                    'h-[34px] w-[34px] items-center justify-center overflow-hidden rounded-full',
                    isWritten ? 'bg-cell-recorded' : 'border border-dashed border-unchecked',
                    isWritten && (isToday ? 'border-2 border-primary' : 'border border-divider'),
                  )}
                >
                  {isWritten && (
                    <Image
                      source={MYPAGE_IMAGES.faceNormal}
                      style={isToday ? { width: 26, height: 28, marginTop: 4 } : { width: 28, height: 30, marginTop: 4 }}
                    />
                  )}
                </View>
                <Text className={cn('font-noto text-13', isToday ? 'text-primary' : 'text-ink-sub')}>
                  {WEEKDAY_LABELS[i]}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* 이번 달 일기 (지난 달은 캘린더에서 날짜로 본다. "전체보기"는 목록 API 페이지 화면이 없어 뺐다) */}
      <Text className="mt-6 font-noto-bold text-17 text-ink" accessibilityRole="header">
        이번 달 일기
      </Text>
      {list}
    </ScreenContainer>
  );
}
