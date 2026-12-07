import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';

import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import { cn } from '@/lib/utils';
import { diaries, DIARY_TODAY, diaryWeekDates, findDiary, type Diary, type DiaryTone } from '@/mocks/diary';
import { formatDateLabel } from '@/mocks/mood';
import { MYPAGE_IMAGES } from '@/constants/mypage';
import { myPageUser } from '@/mocks/mypage';
import { colors } from '@/theme';

const WEEKDAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'];

const TAG_TONE: Record<DiaryTone, string> = {
  calm: 'bg-tag-calm-bg text-tag-calm',
  normal: 'bg-tag-normal-bg text-tag-normal',
};

const openDiary = (date: string) => router.push({ pathname: '/record/diary/[date]', params: { date } });

function DiaryCard({ diary }: { diary: Diary }) {
  const isToday = diary.date === DIARY_TODAY;
  const title = `${formatDateLabel(diary.date)}${isToday ? ' · 오늘' : ''}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, diary.tag?.label, diary.content].filter(Boolean).join(', ')}
      onPress={() => openDiary(diary.date)}
      className="h-[91px] rounded-card-lg border border-line bg-surface pl-[18px] pr-4 pt-3 active:opacity-80"
    >
      <View className="flex-row items-center justify-between">
        <Text className="font-noto-bold text-14 text-ink">{title}</Text>
        {diary.tag && (
          <Text
            className={cn('overflow-hidden rounded-lg px-3 py-0.5 font-noto-bold text-12', TAG_TONE[diary.tag.tone])}
          >
            {diary.tag.label}
          </Text>
        )}
      </View>
      {diary.content !== '' && (
        <View className="mt-2 flex-row items-center gap-2">
          <Text className="flex-1 font-noto text-14 leading-[19px] text-ink-sub" numberOfLines={2}>
            {diary.content}
          </Text>
          <Ionicons name="chevron-forward" size={20} color={colors['ink-sub']} />
        </View>
      )}
    </Pressable>
  );
}

// 11 마음 일기 목록 (기록 탭 안, 탭바 유지)
export default function DiaryList() {
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/record');
  };

  const weekWritten = diaryWeekDates.map((d) => d <= DIARY_TODAY && !!findDiary(d));
  const pastDiaries = diaries.filter((d) => d.date <= DIARY_TODAY);

  return (
    <ScreenContainer contentClassName="px-5">
      <TitleBar
        title="마음 일기"
        onPressBack={goBack}
        rightAction={{ icon: 'pencil-outline', accessibilityLabel: '오늘 일기 쓰기', onPress: () => openDiary(DIARY_TODAY) }}
      />

      {/* 말풍선 + 오늘 일기 쓰기 */}
      <View className="mt-4 rounded-sheet border border-line bg-surface px-[17px] pb-[17px] pt-[18px]">
        <View className="flex-row items-center gap-5">
          <Image
            source={MYPAGE_IMAGES.faceAvatarCircle}
            style={{ width: 56, height: 56, borderRadius: 28 }}
            accessibilityLabel="마음이"
          />
          <View className="flex-1 rounded-card bg-app px-3.5 py-2.5">
            {/* 말풍선 꼬리 */}
            <View className="absolute -left-1.5 top-[22px] h-3 w-3 rotate-45 bg-app" />
            <Text className="font-noto-bold text-15 text-ink">{myPageUser.nickname}님, 오늘 마음은 어땠어요?</Text>
            <Text className="mt-0.5 font-noto text-12 text-ink-sub">한 줄만 써도 충분해요</Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => openDiary(DIARY_TODAY)}
          className="mt-3.5 h-[46px] flex-row items-center justify-center gap-2 rounded-card bg-primary active:opacity-80"
        >
          <Ionicons name="pencil-outline" size={18} color={colors['on-primary']} />
          <Text className="font-noto-bold text-16 text-on-primary">오늘 일기 쓰기</Text>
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
          {diaryWeekDates.map((date, i) => {
            const isToday = date === DIARY_TODAY;
            const written = weekWritten[i];
            return (
              <View
                key={date}
                className="items-center gap-1.5"
                accessible
                accessibilityLabel={`${WEEKDAY_LABELS[i]}요일 ${written ? '작성함' : '작성 안 함'}${isToday ? ', 오늘' : ''}`}
              >
                <View
                  className={cn(
                    'h-[34px] w-[34px] items-center justify-center overflow-hidden rounded-full',
                    written ? 'bg-cell-recorded' : 'border border-dashed border-unchecked',
                    written && (isToday ? 'border-2 border-primary' : 'border border-divider'),
                  )}
                >
                  {written && (
                    <Image
                      source={MYPAGE_IMAGES.faceNormal}
                      style={
                        isToday ? { width: 26, height: 28, marginTop: 4 } : { width: 28, height: 30, marginTop: 4 }
                      }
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

      {/* 지난 일기 */}
      <View className="mt-6 flex-row items-center justify-between">
        <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
          지난 일기
        </Text>
        {/* TODO: 일기 전체 목록 화면 */}
        <Pressable accessibilityRole="button" accessibilityLabel="지난 일기 전체보기" hitSlop={8}>
          <Text className="font-noto text-12 text-ink-sub">전체보기</Text>
        </Pressable>
      </View>
      <View className="mt-3 gap-[13px]">
        {pastDiaries.map((d) => (
          <DiaryCard key={d.date} diary={d} />
        ))}
      </View>
    </ScreenContainer>
  );
}
