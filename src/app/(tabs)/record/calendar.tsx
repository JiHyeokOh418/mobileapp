import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Image, Pressable, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { CalendarDaySummary, CalendarSchedule } from '@/apis/calendar.api';
import WeatherIcon from '@/components/calendar/WeatherIcon';
import WeekScheduleBars from '@/components/calendar/WeekScheduleBars';
import { CheckCircle } from '@/components/common/Chip';
import { DEFAULT_CHARACTER_NAME } from '@/components/character/characterProfile';
import Emoji from '@/components/common/Emoji';
import ListRow, { Card, SectionHeader } from '@/components/common/ListRow';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import RecordNoteBand from '@/components/record/RecordNoteBand';
import ScheduleSheet from '@/components/record/ScheduleSheet';
import { scoreToWeather } from '@/constants/mypage';
import { useCharacter } from '@/hooks/useCharacter';
import { useCalendarDay, useCalendarMonth, useMonthSchedules } from '@/hooks/useSchedule';
import { goBack } from '@/lib/navigation';
import { formatDate, formatMeridiemTime, pad, shiftMonth, toDate, toDateKey, toMonthKey } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** 해당 월을 주 단위로 자른 날짜 키 배열 (앞뒤 빈칸은 null) */
function buildWeeks(monthKey: string) {
  const [year, month] = monthKey.split('-').map(Number);
  const first = new Date(year, month - 1, 1).getDay();
  const days = new Date(year, month, 0).getDate();
  const cells: (string | null)[] = Array(first).fill(null);
  for (let d = 1; d <= days; d++) cells.push(`${year}-${pad(month)}-${pad(d)}`);
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

interface DayCellProps {
  dateKey: string;
  weekday: number;
  today: string;
  summary: CalendarDaySummary | undefined;
  selected: boolean;
  /** 한 줄(주) 높이: 화면 높이에 맞춰 계산한 값 (모든 달 같음) */
  height: number;
  onPress: () => void;
}

function DayCell({ dateKey, weekday, today, summary, selected, height, onPress }: DayCellProps) {
  const day = Number(dateKey.slice(-2));
  const isToday = dateKey === today;
  const isFuture = dateKey > today;
  const isHospital = !!summary?.hasHospitalVisit;
  // 기분 얼굴 대신 마음 날씨 아이콘 (moodScore 1~5 → 비 와요 ~ 화창해요)
  const weather = summary?.moodScore != null ? scoreToWeather(summary.moodScore) : null;

  const textColor = isToday
    ? 'text-on-primary'
    : isFuture
      ? 'text-ink-faint'
      : weekday === 0
        ? 'text-sunday'
        : weekday === 6
          ? 'text-accent-blue'
          : 'text-ink';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[formatDate(dateKey), isToday && '오늘', weather && `마음 날씨 ${weather.label}`, isHospital && '병원 가는 날']
        .filter(Boolean)
        .join(', ')}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{ height }}
      className={cn(
        'flex-1 items-center rounded-[10px] pt-1',
        selected && 'bg-selected',
        isHospital && 'border-[1.5px] border-book-calendar-spine',
      )}
    >
      {/* 날짜 숫자: 오늘은 파란 동그라미 */}
      <View className={cn('h-[22px] w-[22px] items-center justify-center rounded-full', isToday && 'bg-primary')}>
        <Text className={cn('font-noto-bold text-12', textColor)}>{day}</Text>
      </View>
      {weather && (
        <View className="mt-0.5 items-center">
          <WeatherIcon id={weather.id} size={20} />
        </View>
      )}
    </Pressable>
  );
}

/** 월 이동: 36px 흰 둥근 버튼 */
function MonthButton({ icon, label, onPress }: { icon: 'chevron-back' | 'chevron-forward'; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      className="h-9 w-9 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
    >
      <Ionicons name={icon} size={20} color={colors.primary} />
    </Pressable>
  );
}

/** 고른 날 상세: 기분·목표·일정·일기 (GET /calendar/days/{day}) */
function DayDetail({ day, onPressSchedule }: { day: string; onPressSchedule: (s: CalendarSchedule) => void }) {
  const detail = useCalendarDay(day);
  const data = detail.data;

  if (detail.isPending) return <LoadingView />;
  if (detail.isError || !data) return <ErrorView onRetry={() => detail.refetch()} />;

  const weather = data.mood ? scoreToWeather(data.mood.score) : null;

  return (
    <View className="mt-4 gap-2">
      <SectionHeader
        title={`${formatDate(day)}${data.isToday ? ' · 오늘' : ''}`}
        caption="고른 날의 마음과 일정"
        right={
          data.goals.total > 0 ? (
            <Text className="font-noto-bold text-13 text-primary">
              목표 {data.goals.completed} / {data.goals.total} 완료
            </Text>
          ) : null
        }
      />

      {/* 마음 기록: 있으면 상세(08)로, 없으면 안내 */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={weather ? `마음 날씨 ${weather.label}, 자세히 보기` : '마음 기록 보기'}
        onPress={() => router.push({ pathname: '/record/emotion/[date]', params: { date: day } })}
        className="active:opacity-80"
      >
        {weather ? (
          <Card className="flex-row items-center gap-3 p-4">
            <Image source={weather.image} style={{ width: 48, height: 48 }} />
            <View className="flex-1 gap-1.5">
              <Text className="font-noto-bold text-15 text-ink">{weather.label}</Text>
              {data.mood?.tag && (
                <View className="h-6 self-start justify-center rounded-full bg-soft-blue px-2.5">
                  <Text className="font-noto-bold text-12 text-accent-blue">{data.mood.tag}</Text>
                </View>
              )}
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.chevron} />
          </Card>
        ) : (
          <Card className="items-center gap-2.5 py-3">
            <Emoji name="spiral_calendar" size={40} />
            <Text className="font-noto text-14 text-ink-sub">마음 기록이 없어요</Text>
          </Card>
        )}
      </Pressable>

      {data.goals.items.map((goal) => (
        <View
          key={goal.missionId}
          accessible
          accessibilityLabel={`${goal.name}, ${goal.completed ? '완료' : '아직'}`}
          className="min-h-14 flex-row items-center gap-3.5 rounded-item border-[1.5px] border-line bg-surface px-3.5 py-2.5"
        >
          <CheckCircle checked={goal.completed} />
          <View className="flex-1 gap-px">
            <Text className="font-noto-bold text-14 text-ink">{goal.name}</Text>
            {goal.description ? <Text className="font-noto text-12 text-ink-sub">{goal.description}</Text> : null}
          </View>
          <Text
            className={cn(
              'overflow-hidden rounded-lg px-3 py-1 font-noto-bold text-12',
              goal.completed ? 'bg-tag-calm-bg text-tag-calm' : 'bg-line text-ink-sub',
            )}
          >
            {goal.completed ? '완료' : '아직'}
          </Text>
        </View>
      ))}

      {/* 일정: 왼쪽 색 막대 + 제목·시간 + 종류 칩. 병원 일정(editable=false)은 고칠 수 없다 */}
      {data.schedules.map((s) => {
        const personal = s.scheduleType === 'personal';
        return (
          <Pressable
            key={s.scheduleId}
            accessibilityRole="button"
            accessibilityLabel={`${s.title}, ${formatMeridiemTime(s.startAt)}, ${personal ? '개인 일정' : '병원 일정'}`}
            disabled={!s.editable}
            onPress={() => onPressSchedule(s)}
            className="min-h-14 flex-row items-center gap-3 rounded-item border-[1.5px] border-line bg-surface px-3.5 py-2.5 active:opacity-80"
          >
            <View className={cn('h-8 w-1 rounded-sm', personal ? 'bg-badge-point' : 'bg-book-calendar-spine')} />
            <View className="flex-1 gap-0.5">
              <Text className="font-noto-medium text-15 text-ink">{s.title}</Text>
              <Text className="font-noto text-12 text-ink-sub">{formatMeridiemTime(s.startAt) + (s.memo ? ` · ${s.memo}` : '')}</Text>
            </View>
            <View className={cn('h-6 justify-center rounded-full px-2.5', personal ? 'bg-bar-personal' : 'bg-hospital-bg')}>
              <Text className={cn('font-noto-bold text-12', personal ? 'text-bar-personal-text' : 'text-hospital-text')}>
                {personal ? '개인 일정' : '병원'}
              </Text>
            </View>
          </Pressable>
        );
      })}

      <Card>
        <ListRow
          icon="book-outline"
          title={data.diary ? '마음 일기' : '일기 쓰기'}
          subtitle={data.diary?.preview ?? '한 줄만 써도 충분해요'}
          onPress={() => router.push({ pathname: '/record/diary/[date]', params: { date: day } })}
        />
      </Card>
    </View>
  );
}

// 04 캘린더 (기록 탭 안, 2뎁스라 탭바 없음). ?date=YYYY-MM-DD 로 들어오면 그 날을 고른 채로 연다
export default function Calendar() {
  const params = useLocalSearchParams<{ date?: string }>();
  const initialDay = params.date ?? toDateKey(new Date());
  const [monthKey, setMonthKey] = useState(() => toMonthKey(initialDay));
  const [selected, setSelected] = useState(initialDay);
  /** undefined: 닫힘 / null: 새 일정 / 일정: 고치기 */
  const [sheetSchedule, setSheetSchedule] = useState<CalendarSchedule | null | undefined>(undefined);
  const month = useCalendarMonth(monthKey);
  const { schedules } = useMonthSchedules(monthKey);
  const today = month.data?.today ?? toDateKey(new Date());
  const byDate = new Map(month.data?.days.map((d) => [d.date, d]));
  const [y, m] = monthKey.split('-').map(Number);
  const characterName = useCharacter().data?.name ?? DEFAULT_CHARACTER_NAME;
  const nameTag = `${characterName} · ${new Date().getFullYear()}`;

  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  /** 달력 위쪽 고정 영역: 화면 여백 + 제목 줄(48) + 위 간격(8) + 월 이동 줄(52) + 요일 줄(28) */
  const calendarTop = layout.screenPaddingTop + 48 + 8 + 52 + 28;
  // 칸 크기는 모든 달에 같게: 5주짜리 달이 첫 화면에 꽉 차는 높이로 고정 (6주짜리 달은 조금 스크롤)
  const rowHeight = Math.max(
    88,
    // 2뎁스 화면이라 탭바가 없어 탭바 높이는 빼지 않는다
    Math.floor((windowHeight - insets.top - calendarTop - insets.bottom) / 5),
  );

  const scrollRef = useRef<ScrollViewInstance>(null);
  const detailY = useRef(0);
  // 달력이 첫 화면을 채워 하루 상세가 가려지므로, 날짜를 누르면 상세 위치로 스크롤한다
  const selectDay = (dateKey: string) => {
    setSelected(dateKey);
    scrollRef.current?.scrollTo({ y: Math.max(0, detailY.current - 12), animated: true });
  };

  return (
    <ScreenContainer scrollRef={scrollRef}>
      <TitleBar
        title="캘린더"
        onPressBack={() => goBack('/record')}
        rightAction={{ icon: 'add', accessibilityLabel: '일정 추가', onPress: () => setSheetSchedule(null) }}
      />
      <RecordNoteBand id="calendar" tag="캘린더 노트" sub="마음 날씨와 일정을 한눈에" nameTag={nameTag} />

      <View className="mt-4 h-[52px] flex-row items-center justify-between">
        <MonthButton icon="chevron-back" label="이전 달" onPress={() => setMonthKey((k) => shiftMonth(k, -1))} />
        <Text className="font-noto-bold text-18 text-ink" accessibilityRole="header">
          {y}년 {m}월
        </Text>
        <MonthButton icon="chevron-forward" label="다음 달" onPress={() => setMonthKey((k) => shiftMonth(k, 1))} />
      </View>

      <Card className="px-2.5 py-3">
        <View className="h-7 flex-row items-center">
          {WEEKDAYS.map((w, i) => (
            <Text
              key={w}
              className={cn(
                'flex-1 text-center font-noto-bold text-12',
                i === 0 ? 'text-sunday' : i === 6 ? 'text-accent-blue' : 'text-ink-sub',
              )}
            >
              {w}
            </Text>
          ))}
        </View>

        {month.isError ? (
          <ErrorView onRetry={() => month.refetch()} />
        ) : (
          buildWeeks(monthKey).map((week, wi) => (
            // 일정 띠지는 이 줄 위에 겹쳐 그린다
            <View key={wi} className="relative flex-row">
              {week.map((dateKey, di) =>
                dateKey ? (
                  <DayCell
                    key={dateKey}
                    dateKey={dateKey}
                    weekday={di}
                    today={today}
                    summary={byDate.get(dateKey)}
                    selected={dateKey === selected}
                    height={rowHeight}
                    onPress={() => selectDay(dateKey)}
                  />
                ) : (
                  <View key={di} className="flex-1" style={{ height: rowHeight }} />
                ),
              )}
              <WeekScheduleBars week={week} schedules={schedules} rowHeight={rowHeight} />
            </View>
          ))
        )}

        {/* 범례 */}
        <View className="mt-2.5 flex-row flex-wrap gap-3 px-1">
          <View className="flex-row items-center gap-1">
            <View className="h-3 w-3 rounded-[4px] border-[1.5px] border-book-calendar-spine" />
            <Text className="font-noto text-12 text-ink-sub">병원 가는 날</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <View className="h-1.5 w-3.5 rounded-sm bg-bar-personal" />
            <Text className="font-noto text-12 text-ink-sub">개인 일정</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <View className="h-3 w-3 rounded-full bg-primary" />
            <Text className="font-noto text-12 text-ink-sub">오늘</Text>
          </View>
        </View>
      </Card>

      {/* 날짜를 누르면 이 위치로 스크롤한다 (layout.y = 스크롤 콘텐츠 안 위치) */}
      <View onLayout={(e) => (detailY.current = e.nativeEvent.layout.y)}>
        <DayDetail day={selected} onPressSchedule={setSheetSchedule} />
      </View>
      <ScheduleSheet
        visible={sheetSchedule !== undefined}
        schedule={sheetSchedule ?? null}
        defaultDate={toDate(selected)}
        onClose={() => setSheetSchedule(undefined)}
      />
    </ScreenContainer>
  );
}

