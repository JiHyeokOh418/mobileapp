import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { MonthReflection, WeekReflection } from '@/apis/record.api';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import EmotionTag from '@/components/mypage/EmotionTag';
import WeekMoodChart from '@/components/mypage/WeekMoodChart';
import { MYPAGE_IMAGES, scoreToWeather, weathers, type WeatherId } from '@/constants/mypage';
import { useMonthReflection, useWeekReflection } from '@/hooks/useRecord';
import { goBack } from '@/lib/navigation';
import { formatDate, shiftMonth, toDate, toDateKey, toMonthKey, weekDateKeys } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

type Tab = 'week' | 'month';

const TABS: { id: Tab; label: string }[] = [
  { id: 'week', label: '이번 주' },
  { id: 'month', label: '이번 달' },
];

const WEEKDAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];
const weatherIdOf = (score: number | null) => (score == null ? null : scoreToWeather(score).id);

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

interface Summary {
  caption: string;
  title: string;
  body: string;
  footnote: string;
}

function SummaryCard({ summary }: { summary: Summary }) {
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

function WeekView({ data, today }: { data: WeekReflection; today: string }) {
  const days = data.days.map((d) => weatherIdOf(d.moodScore));
  const max = Math.max(1, ...data.tagCounts.map((t) => t.count));
  const best = data.bestDay?.moodScore != null ? data.bestDay : null;

  return (
    <>
      <SummaryCard
        summary={{
          caption: data.days.some((d) => d.day === today) ? '이번 주 마음' : '이 주의 마음',
          title: data.headline,
          body: data.subMessage,
          footnote: `기록한 ${data.recordedDays}일을 바탕으로 정리했어요`,
        }}
      />

      <Card className="px-4 pb-4 pt-6">
        <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
          마음 흐름
        </Text>
        <Text className="mb-2 mt-1 font-noto text-12 text-ink-sub">기록하지 않은 날은 점선으로 이어요</Text>
        <WeekMoodChart days={days} todayIndex={data.days.findIndex((d) => d.day === today)} />
        {best && (
          <View className="mt-2 flex-row items-center gap-1.5">
            <Ionicons name="sunny-outline" size={16} color={colors['weather-sunny']} />
            <Text className="font-noto text-12 text-ink-sub">
              {WEEKDAY_NAMES[toDate(best.day).getDay()]}요일 마음 날씨가 가장 맑았어요 ({scoreToWeather(best.moodScore!).label})
            </Text>
          </View>
        )}
      </Card>

      {data.tagCounts.length > 0 && (
        <Card className="px-4 pb-3.5 pt-[22px]">
          <Text className="mb-2.5 font-noto-bold text-17 text-ink" accessibilityRole="header">
            자주 느낀 마음
          </Text>
          {data.tagCounts.map(({ tag, count }) => (
            <View key={tag} className="h-[33px] flex-row items-center" accessible accessibilityLabel={`${tag} ${count}일`}>
              <Text className="w-[67px] font-noto-medium text-15 text-ink">{tag}</Text>
              <View className="h-2 flex-1 overflow-hidden rounded-full bg-tile-off">
                <View className="h-2 rounded-full bg-primary" style={{ width: `${(count / max) * 100}%` }} />
              </View>
              <Text className="w-[52px] text-right font-noto text-13 text-ink-sub">{count}일</Text>
            </View>
          ))}
        </Card>
      )}
      {/* "산책한 날엔 마음 날씨가 맑았어요" 같은 연관 카드는 API 가 없어 넣지 않았다 */}

      <View className="mt-7 flex-row items-center justify-between">
        <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
          이 주 기록
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="이번 달 보기"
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
        {data.records.length === 0 && (
          <Text className="py-6 text-center font-noto text-13 text-ink-muted">이 주에 남긴 마음 기록이 없어요</Text>
        )}
        {data.records.map((r, i) => {
          const w = r.moodScore != null ? scoreToWeather(r.moodScore) : null;
          return (
            <Pressable
              key={r.day}
              accessibilityRole="button"
              accessibilityLabel={[formatDate(r.day), w?.label, r.moodTag, r.memo].filter(Boolean).join(', ')}
              onPress={() => router.push({ pathname: '/record/emotion/[date]', params: { date: r.day } })}
              className={cn(
                'h-[73px] flex-row items-center gap-4 active:opacity-70',
                i < data.records.length - 1 && 'border-b border-divider',
              )}
            >
              {w && <Image source={w.image} style={{ width: 30, height: 30 }} />}
              <View className="flex-1 gap-1.5">
                <View className="flex-row items-center gap-[9px]">
                  <Text className="font-noto-medium text-16 text-ink">{formatDate(r.day)}</Text>
                  {w && <Text className="font-noto text-12 text-ink-sub">{w.label}</Text>}
                </View>
                {/* 감정 태그 + 요약은 가로 한 줄 */}
                <View className="flex-row items-center gap-[9px]">
                  {r.moodTag && <EmotionTag label={r.moodTag} />}
                  <Text className="flex-1 font-noto text-12 text-ink-sub" numberOfLines={1}>
                    {r.memo}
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

function MonthView({ data, today }: { data: MonthReflection; today: string }) {
  const [year, month] = data.month.split('-').map(Number);
  const first = new Date(year, month - 1, 1).getDay();
  const count = new Date(year, month, 0).getDate();
  const cells: (string | null)[] = Array(first).fill(null);
  for (let d = 1; d <= count; d++) cells.push(`${year}-${pad(month)}-${pad(d)}`);
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  const weatherByDate = new Map(data.days.map((d) => [d.day, weatherIdOf(d.moodScore)]));
  const countOf = (id: WeatherId) => data.days.filter((d) => weatherIdOf(d.moodScore) === id).length;
  // 막대는 기록이 있는 날씨만, 화창 → 비 순서
  const bars = (['sunny', 'clear', 'partly', 'cloudy', 'rain'] as WeatherId[])
    .map((id) => ({ id, n: countOf(id) }))
    .filter((b) => b.n > 0);

  return (
    <>
      <SummaryCard
        summary={{
          caption: `${month}월 마음`,
          title: data.headline,
          body: data.subMessage,
          footnote: `기록한 ${data.recordedDays}일을 바탕으로 정리했어요`,
        }}
      />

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
                const w = weatherByDate.get(date) ?? null;
                const isToday = date === today;
                const day = Number(date.slice(-2));
                return (
                  <View key={date} className="flex-1 items-center">
                    <View
                      accessible
                      accessibilityLabel={`${formatDate(date)}${w ? `, ${weathers.find((x) => x.id === w)!.label}` : ''}${isToday ? ', 오늘' : ''}`}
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
                            : date > today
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
          {month}월 마음 날씨
        </Text>
        <View className="mt-3.5 h-3 flex-row gap-0.5 overflow-hidden rounded-full">
          {bars.map((b) => (
            <View key={b.id} className={WEATHER_BG[b.id]} style={{ flex: b.n }} />
          ))}
        </View>
        <View className="mt-3 flex-row justify-between">
          <Text className="font-noto text-13 text-ink-sub">맑은 날 {data.weatherCounts.good}일</Text>
          <Text className="font-noto text-13 text-ink-sub">구름 낀 날 {data.weatherCounts.neutral}일</Text>
          <Text className="font-noto text-13 text-ink-sub">흐린 날 {data.weatherCounts.bad}일</Text>
        </View>
      </Card>
    </>
  );
}

// 09 마음 돌아보기 – 주 / 10 달 (/mypage/review?tab=week|month). GET /reflections/week·month
export default function MindReview() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ tab?: string }>();
  const tab: Tab = params.tab === 'month' ? 'month' : 'week';
  const today = toDateKey(new Date());
  /** 보고 있는 주의 월요일 / 보고 있는 달 */
  const [weekStart, setWeekStart] = useState(() => weekDateKeys(today)[0]);
  const [monthKey, setMonthKey] = useState(() => toMonthKey(today));
  const week = useWeekReflection(weekStart, tab === 'week');
  const monthQuery = useMonthReflection(monthKey, tab === 'month');
  const query = tab === 'week' ? week : monthQuery;

  const weekKeys = weekDateKeys(weekStart);
  const [y, m] = monthKey.split('-').map(Number);
  const rangeLabel =
    tab === 'week'
      ? `${toDate(weekKeys[0]).getMonth() + 1}월 ${toDate(weekKeys[0]).getDate()}일 – ${toDate(weekKeys[6]).getMonth() + 1}월 ${toDate(weekKeys[6]).getDate()}일`
      : `${y}년 ${m}월`;
  // 미래로는 가지 않는다
  const canNext = tab === 'week' ? weekKeys[6] < today : monthKey < toMonthKey(today);
  const move = (delta: number) => {
    if (tab === 'week') {
      const d = toDate(weekStart);
      setWeekStart(toDateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta * 7)));
    } else setMonthKey((k) => shiftMonth(k, delta));
  };

  let body: ReactNode;
  if (query.isPending) body = <LoadingView />;
  else if (query.isError) body = <ErrorView onRetry={() => query.refetch()} />;
  else if (tab === 'week' && week.data) body = <WeekView data={week.data} today={today} />;
  else if (monthQuery.data) body = <MonthView data={monthQuery.data} today={today} />;

  return (
    <ScreenContainer>
      <TitleBar title="마음 돌아보기" onPressBack={() => goBack('/mypage')} />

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

      <View className="mx-[-4px] mt-3.5 h-7 flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tab === 'week' ? '이전 주' : '이전 달'}
          hitSlop={10}
          onPress={() => move(-1)}
        >
          <Ionicons name="chevron-back" size={20} color={colors['ink-sub']} />
        </Pressable>
        <Text className="font-noto-medium text-15 text-ink">{rangeLabel}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tab === 'week' ? '다음 주' : '다음 달'}
          accessibilityState={{ disabled: !canNext }}
          disabled={!canNext}
          hitSlop={10}
          onPress={() => move(1)}
          className={cn(!canNext && 'opacity-30')}
        >
          <Ionicons name="chevron-forward" size={20} color={colors['ink-sub']} />
        </Pressable>
      </View>

      {body}

      <View style={{ height: insets.bottom + 16 }} />
    </ScreenContainer>
  );
}
