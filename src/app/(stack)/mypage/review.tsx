import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import EmotionTag from '@/components/mypage/EmotionTag';
import WeekMoodChart from '@/components/mypage/WeekMoodChart';
import { cn } from '@/lib/utils';
import { formatDateLabel } from '@/mocks/mood';
import { MYPAGE_IMAGES, weathers, type WeatherId } from '@/constants/mypage';
import {
  monthSummary,
  REVIEW_MONTH,
  REVIEW_TODAY,
  REVIEW_YEAR,
  weatherByDate,
  weekDates,
  weekEmotionCounts,
  weekHighlight,
  weekInsight,
  weekRangeLabel,
  weekRecords,
  weekSummary,
} from '@/mocks/review';
import { colors } from '@/theme';

type Tab = 'week' | 'month';

const TABS: { id: Tab; label: string }[] = [
  { id: 'week', label: '이번 주' },
  { id: 'month', label: '이번 달' },
];

const weatherOf = (id: WeatherId) => weathers.find((w) => w.id === id)!;

/** 'bg-weather-sunny' 등. className 을 문자열 조합으로 만들면 tailwind 가 못 찾으므로 전체 이름을 나열 */
const WEATHER_BG: Record<WeatherId, string> = {
  sunny: 'bg-weather-sunny',
  clear: 'bg-weather-clear',
  partly: 'bg-weather-partly',
  cloudy: 'bg-weather-cloudy',
  rain: 'bg-weather-rain',
};

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <View className={cn('mt-[17px] rounded-card-lg border border-line bg-surface', className)}>{children}</View>;
}

function SummaryCard({ summary }: { summary: typeof weekSummary }) {
  return (
    <View className="mt-4 flex-row items-center gap-5 rounded-card-lg border border-line bg-surface py-6 pl-6 pr-4">
      <Image
        source={MYPAGE_IMAGES.mascotDefault}
        style={{ width: 42, height: 44 }}
        accessibilityLabel="마음이 캐릭터"
      />
      <View className="flex-1 gap-[5px]">
        <Text className="font-noto text-12 text-ink-sub">{summary.caption}</Text>
        {/* 주간 요약은 한 줄 유지 (디자인 기준) */}
        <Text
          className="font-noto-bold text-16 leading-[23px] text-ink"
          numberOfLines={summary.title.includes('\n') ? 2 : 1}
          // 좁은 화면(360)에서도 한 줄 유지: 네이티브는 글자를 85%까지 줄인다
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {summary.title}
        </Text>
        <Text className="font-noto text-15 leading-[21px] text-ink-sub">{summary.body}</Text>
        <Text className="font-noto text-11 text-ink-sub">{summary.footnote}</Text>
      </View>
    </View>
  );
}

function WeekView() {
  const days = weekDates.map((d) => weatherByDate[d] ?? null);
  const max = Math.max(...weekEmotionCounts.map((e) => e.days));

  return (
    <>
      <SummaryCard summary={weekSummary} />

      <Card className="px-4 pb-4 pt-6">
        <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
          마음 흐름
        </Text>
        <Text className="mb-2 mt-1 font-noto text-12 text-ink-sub">기록하지 않은 날은 점선으로 이어요</Text>
        <WeekMoodChart days={days} todayIndex={weekDates.indexOf(REVIEW_TODAY)} />
        <View className="mt-2 flex-row items-center gap-1.5">
          <Ionicons name="sunny-outline" size={16} color={colors['weather-sunny']} />
          <Text className="font-noto text-12 text-ink-sub">{weekHighlight}</Text>
        </View>
      </Card>

      <Card className="px-4 pb-3.5 pt-[22px]">
        <Text className="mb-2.5 font-noto-bold text-17 text-ink" accessibilityRole="header">
          자주 느낀 마음
        </Text>
        {weekEmotionCounts.map(({ emotion, days: n }) => (
          <View
            key={emotion}
            className="h-[33px] flex-row items-center"
            accessible
            accessibilityLabel={`${emotion} ${n}일`}
          >
            <Text className="w-[67px] font-noto-medium text-15 text-ink">{emotion}</Text>
            <View className="h-2 flex-1 overflow-hidden rounded-full bg-tile-off">
              <View className="h-2 rounded-full bg-primary" style={{ width: `${(n / max) * 100}%` }} />
            </View>
            <Text className="w-[52px] text-right font-noto text-13 text-ink-sub">{n}일</Text>
          </View>
        ))}
      </Card>

      <Card className="h-[89px] flex-row items-center gap-[13px] px-4">
        <View className="h-[39px] w-[39px] items-center justify-center rounded-button bg-soft-mint">
          <MaterialCommunityIcons name="shoe-print" size={22} color={colors['mint-check']} />
        </View>
        <View className="flex-1 gap-[3px]">
          <Text className="font-noto-medium text-16 text-ink" numberOfLines={1}>
            {weekInsight.title}
          </Text>
          <Text className="font-noto text-12 text-ink-sub" numberOfLines={1}>
            {weekInsight.desc} <MaterialCommunityIcons name="star-four-points" size={12} color={colors.moon} />
          </Text>
          <Text className="font-noto text-12 text-ink-sub">{weekInsight.note}</Text>
        </View>
      </Card>

      <View className="mt-7 flex-row items-center justify-between">
        <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
          이번 주 기록
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="기록 전체 보기"
          // 이번 달 보기를 새 화면으로 열어 뒤로가기 시 이번 주로 돌아오게 한다
          onPress={() => router.push({ pathname: '/mypage/review', params: { tab: 'month' } })}
          className="flex-row items-center gap-0.5"
          hitSlop={8}
        >
          <Text className="font-noto text-13 text-ink-sub">전체 보기</Text>
          <Ionicons name="chevron-forward" size={16} color={colors['ink-sub']} />
        </Pressable>
      </View>

      <Card className="py-1 pl-6 pr-4">
        {weekRecords.map((r, i) => {
          const w = weatherOf(r.weather);
          return (
            <Pressable
              key={r.date}
              accessibilityRole="button"
              accessibilityLabel={`${formatDateLabel(r.date)}, ${w.label}, ${r.emotion}, ${r.summary}`}
              onPress={() => router.push({ pathname: '/record/emotion/[date]', params: { date: r.date } })}
              className={cn(
                'h-[73px] flex-row items-center gap-4 active:opacity-70',
                i < weekRecords.length - 1 && 'border-b border-divider',
              )}
            >
              <Image source={w.image} style={{ width: 30, height: 30 }} />
              <View className="flex-1 gap-1.5">
                <View className="flex-row items-center gap-[9px]">
                  <Text className="font-noto-medium text-16 text-ink">{formatDateLabel(r.date)}</Text>
                  <Text className="font-noto text-12 text-ink-sub">{w.label}</Text>
                </View>
                {/* 감정 태그 + 요약은 가로 한 줄 */}
                <View className="flex-row items-center gap-[9px]">
                  <EmotionTag label={r.emotion} />
                  <Text className="flex-1 font-noto text-12 text-ink-sub" numberOfLines={1}>
                    {r.summary}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors['ink-sub']} />
            </Pressable>
          );
        })}
      </Card>
    </>
  );
}

const pad = (n: number) => String(n).padStart(2, '0');

function MonthView() {
  const first = new Date(REVIEW_YEAR, REVIEW_MONTH - 1, 1).getDay();
  const count = new Date(REVIEW_YEAR, REVIEW_MONTH, 0).getDate();
  const cells: (string | null)[] = Array(first).fill(null);
  for (let d = 1; d <= count; d++) cells.push(`${REVIEW_YEAR}-${pad(REVIEW_MONTH)}-${pad(d)}`);
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  const recorded = Object.entries(weatherByDate).filter(([d]) => d.startsWith(`${REVIEW_YEAR}-${pad(REVIEW_MONTH)}`));
  const countOf = (id: WeatherId) => recorded.filter(([, w]) => w === id).length;
  // 막대는 기록이 있는 날씨만, 화창 → 비 순서
  const bars = (['sunny', 'clear', 'partly', 'cloudy', 'rain'] as WeatherId[])
    .map((id) => ({ id, n: countOf(id) }))
    .filter((b) => b.n > 0);

  return (
    <>
      <SummaryCard summary={monthSummary} />

      <Card className="px-3.5 py-4">
        <View className="flex-row">
          {['일', '월', '화', '수', '목', '금', '토'].map((d) => (
            <Text key={d} className="flex-1 text-center font-noto text-12 text-ink-sub">
              {d}
            </Text>
          ))}
        </View>
        <View className="mt-5 gap-2.5">
          {weeks.map((week, wi) => (
            <View key={wi} className="flex-row">
              {week.map((date, di) => {
                if (!date) return <View key={di} className="flex-1" />;
                const w = weatherByDate[date];
                const isToday = date === REVIEW_TODAY;
                const day = Number(date.slice(-2));
                return (
                  <View key={date} className="flex-1 items-center">
                    <View
                      accessible
                      accessibilityLabel={`${formatDateLabel(date)}${w ? `, ${weatherOf(w).label}` : ''}${isToday ? ', 오늘' : ''}`}
                      className={cn(
                        'h-[34px] w-[34px] items-center justify-center rounded-full',
                        w && WEATHER_BG[w],
                        isToday && 'border-2 border-accent-blue',
                      )}
                    >
                      <Text
                        className={cn(
                          'text-13',
                          w
                            ? 'font-noto-bold text-ink'
                            : date > REVIEW_TODAY
                              ? 'font-noto text-ink-faint'
                              : 'font-noto text-ink-sub',
                        )}
                      >
                        {day}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
        <View className="mt-[22px] flex-row flex-wrap justify-between gap-x-2 gap-y-1 px-0.5">
          {weathers
            .slice()
            .reverse()
            .map((w) => (
              <View key={w.id} className="flex-row items-center gap-1">
                <View className={cn('h-2 w-2 rounded-full', WEATHER_BG[w.id])} />
                <Text className="font-noto text-12 text-ink-sub">{w.label}</Text>
              </View>
            ))}
        </View>
      </Card>

      <Card className="px-4 pb-[18px] pt-5">
        <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
          {REVIEW_MONTH}월 마음 날씨
        </Text>
        <View className="mt-3.5 h-3 flex-row gap-0.5 overflow-hidden rounded-full">
          {bars.map((b) => (
            <View key={b.id} className={WEATHER_BG[b.id]} style={{ flex: b.n }} />
          ))}
        </View>
        <View className="mt-3 flex-row justify-between">
          <Text className="font-noto text-13 text-ink-sub">맑은 날 {countOf('sunny') + countOf('clear')}일</Text>
          <Text className="font-noto text-13 text-ink-sub">구름 낀 날 {countOf('partly')}일</Text>
          <Text className="font-noto text-13 text-ink-sub">흐린 날 {countOf('cloudy') + countOf('rain')}일</Text>
        </View>
      </Card>
    </>
  );
}

// 09 마음 돌아보기 – 이번 주 / 10 이번 달 (/mypage/review?tab=week|month)
export default function MindReview() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ tab?: string }>();
  const tab: Tab = params.tab === 'month' ? 'month' : 'week';

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/mypage');
  };

  return (
    <ScreenContainer>
      <TitleBar title="마음 돌아보기" onPressBack={goBack} />

      <View
        className="mt-4 h-11 flex-row rounded-full border border-divider bg-line px-[5px] py-1"
        accessibilityRole="tablist"
      >
        {TABS.map((t) => {
          const selected = tab === t.id;
          return (
            <Pressable
              key={t.id}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => router.setParams({ tab: t.id })}
              className={cn(
                'h-[34px] flex-1 items-center justify-center rounded-full border',
                selected ? 'border-divider bg-surface' : 'border-transparent',
              )}
            >
              <Text
                className={cn('text-15', selected ? 'font-noto-bold text-primary' : 'font-noto-medium text-ink-muted')}
              >
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* TODO: 이전·다음 주/달 이동 (API 연결 시) */}
      <View className="mx-[-4px] mt-3.5 h-7 flex-row items-center justify-between">
        <Ionicons name="chevron-back" size={20} color={colors['ink-sub']} />
        <Text className="font-noto-medium text-15 text-ink">
          {tab === 'week' ? weekRangeLabel : `${REVIEW_YEAR}년 ${REVIEW_MONTH}월`}
        </Text>
        <Ionicons name="chevron-forward" size={20} color={colors['ink-sub']} />
      </View>

      {tab === 'week' ? <WeekView /> : <MonthView />}

      <View style={{ height: insets.bottom + 16 }} />
    </ScreenContainer>
  );
}
