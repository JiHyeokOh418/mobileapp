import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Image, Pressable, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { CalendarDaySummary, CalendarSchedule } from '@/apis/calendar.api';
import WeatherIcon from '@/components/calendar/WeatherIcon';
import { CheckCircle } from '@/components/common/Chip';
import ListRow from '@/components/common/ListRow';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import EmotionTag from '@/components/mypage/EmotionTag';
import ScheduleSheet from '@/components/record/ScheduleSheet';
import { scoreToWeather } from '@/constants/mypage';
import { useCalendarDay, useCalendarMonth } from '@/hooks/useSchedule';
import { goBack } from '@/lib/navigation';
import { formatDate, formatMeridiemTime, shiftMonth, toDate, toDateKey, toMonthKey } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

const pad = (n: number) => String(n).padStart(2, '0');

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
          ? 'text-primary'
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
      className={cn('flex-1 items-center pt-1.5', selected && 'rounded-lg border-[1.5px] border-dashed border-primary')}
    >
      {/* 날짜 숫자: 오늘은 파란 동그라미 */}
      <View className={cn('h-6 w-6 items-center justify-center rounded-full', isToday && 'bg-primary')}>
        <Text className={cn('font-noto-medium text-13', textColor)}>{day}</Text>
      </View>
      {isHospital && (
        // TODO(캘린더 3단계): 병원 일정은 주황 띠지 + 병원 아이콘으로 옮긴다. 그때까지 임시 표시
        <View className="absolute right-1 top-1.5">
          <MaterialCommunityIcons name="stethoscope" size={12} color={colors.hospital} />
        </View>
      )}
      {weather && (
        <View className="absolute inset-x-0 bottom-1.5 items-center">
          <WeatherIcon id={weather.id} size={20} />
        </View>
      )}
    </Pressable>
  );
}

/** 고른 날 상세: 기분·목표·일정·일기 (GET /calendar/days/{day}) */
function DayDetail({ day, onPressSchedule }: { day: string; onPressSchedule: (s: CalendarSchedule) => void }) {
  const detail = useCalendarDay(day);
  const data = detail.data;

  if (detail.isPending) return <LoadingView />;
  if (detail.isError || !data) return <ErrorView onRetry={() => detail.refetch()} />;

  return (
    <View className="mt-3.5 rounded-sheet border border-line bg-surface px-4 pb-[18px] pt-3.5">
      <View className="h-7 flex-row items-center justify-between">
        <Text className="font-noto-bold text-16 text-ink" accessibilityRole="header">
          {formatDate(day)}
          {data.isToday ? ' · 오늘' : ''}
        </Text>
        <View className="flex-row items-center gap-1.5">
          {data.goals.total > 0 && (
            <Text className="font-noto-bold text-13 text-primary">
              목표 {data.goals.completed} / {data.goals.total} 완료
            </Text>
          )}
          {data.mood && <WeatherIcon id={scoreToWeather(data.mood.score).id} size={22} />}
        </View>
      </View>

      {/* 기분 기록: 있으면 상세(08)로, 없으면 안내 */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={data.mood ? `마음 날씨 ${scoreToWeather(data.mood.score).label}, 자세히 보기` : '기분 기록 보기'}
        onPress={() => router.push({ pathname: '/record/emotion/[date]', params: { date: day } })}
        className="mt-2.5 flex-row items-center gap-2 rounded-item bg-app px-3 py-3 active:opacity-80"
      >
        {data.mood ? (
          <>
            <Image source={scoreToWeather(data.mood.score).image} style={{ width: 26, height: 26 }} />
            <Text className="font-noto-bold text-14 text-ink">{scoreToWeather(data.mood.score).label}</Text>
            {data.mood.tag && <EmotionTag label={data.mood.tag} />}
          </>
        ) : (
          <Text className="font-noto text-13 text-ink-sub">기분 기록이 없어요</Text>
        )}
        <View className="flex-1" />
        <Ionicons name="chevron-forward" size={18} color={colors.chevron} />
      </Pressable>

      {data.goals.items.length > 0 && (
        <View className="mt-2 gap-2">
          {data.goals.items.map((goal) => (
            <View
              key={goal.missionId}
              accessible
              accessibilityLabel={`${goal.name}, ${goal.completed ? '완료' : '아직'}`}
              className="h-14 flex-row items-center gap-3.5 rounded-item bg-app px-3"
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
        </View>
      )}

      {data.schedules.map((s) => (
        <ListRow
          key={s.scheduleId}
          icon={s.scheduleType === 'personal' ? 'calendar-outline' : 'medkit-outline'}
          title={s.title}
          subtitle={formatMeridiemTime(s.startAt) + (s.memo ? ` · ${s.memo}` : '')}
          // 병원 일정(editable=false)은 고칠 수 없다
          onPress={s.editable ? () => onPressSchedule(s) : undefined}
          className="px-0"
        />
      ))}

      <ListRow
        icon="book-outline"
        title={data.diary ? '마음 일기' : '일기 쓰기'}
        subtitle={data.diary?.preview ?? '한 줄만 써도 충분해요'}
        onPress={() => router.push({ pathname: '/record/diary/[date]', params: { date: day } })}
        className="px-0"
      />
    </View>
  );
}

// 04 캘린더 (기록 탭 안, 탭바 유지). ?date=YYYY-MM-DD 로 들어오면 그 날을 고른 채로 연다
export default function Calendar() {
  const params = useLocalSearchParams<{ date?: string }>();
  const initialDay = params.date ?? toDateKey(new Date());
  const [monthKey, setMonthKey] = useState(() => toMonthKey(initialDay));
  const [selected, setSelected] = useState(initialDay);
  /** undefined: 닫힘 / null: 새 일정 / 일정: 고치기 */
  const [sheetSchedule, setSheetSchedule] = useState<CalendarSchedule | null | undefined>(undefined);
  const month = useCalendarMonth(monthKey);
  const today = month.data?.today ?? toDateKey(new Date());
  const byDate = new Map(month.data?.days.map((d) => [d.date, d]));
  const [y, m] = monthKey.split('-').map(Number);

  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  /** 달력 위쪽 고정 영역: 화면 여백 + 제목 줄(48) + 위 간격(8) + 월 이동 줄(52) + 요일 줄(28) */
  const calendarTop = layout.screenPaddingTop + 48 + 8 + 52 + 28;
  // 칸 크기는 모든 달에 같게: 5주짜리 달이 첫 화면에 꽉 차는 높이로 고정 (6주짜리 달은 조금 스크롤)
  const rowHeight = Math.max(
    88,
    Math.floor((windowHeight - insets.top - calendarTop - layout.tabBarHeight - insets.bottom) / 5),
  );

  const scrollRef = useRef<ScrollViewInstance>(null);
  const detailY = useRef(0);
  // 달력이 첫 화면을 채워 하루 상세가 가려지므로, 날짜를 누르면 상세 위치로 스크롤한다
  const selectDay = (dateKey: string) => {
    setSelected(dateKey);
    scrollRef.current?.scrollTo({ y: Math.max(0, detailY.current - 12), animated: true });
  };

  return (
    <ScreenContainer contentClassName="px-5" scrollRef={scrollRef}>
      <TitleBar
        title="캘린더"
        onPressBack={() => goBack('/record')}
        rightAction={{ icon: 'add', accessibilityLabel: '일정 추가', onPress: () => setSheetSchedule(null) }}
      />

      {/* 화면 좌우 끝까지 흰 띠 (ScreenContainer 의 px-5 를 -mx-5 로 상쇄) */}
      <View className="-mx-5 mt-2 bg-surface">
        <View className="h-[52px] flex-row items-center justify-between px-6">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="이전 달"
            hitSlop={10}
            onPress={() => setMonthKey((k) => shiftMonth(k, -1))}
          >
            <Ionicons name="chevron-back" size={20} color={colors.ink} />
          </Pressable>
          <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
            {y}년 {m}월
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="다음 달"
            hitSlop={10}
            onPress={() => setMonthKey((k) => shiftMonth(k, 1))}
          >
            <Ionicons name="chevron-forward" size={20} color={colors.ink} />
          </Pressable>
        </View>

        <View className="h-7 flex-row items-center px-1">
          {WEEKDAYS.map((w, i) => (
            <Text
              key={w}
              className={cn(
                'flex-1 text-center font-noto text-13',
                i === 0 ? 'text-sunday' : i === 6 ? 'text-primary' : 'text-ink-sub',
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
            // 주 사이 가는 선. 캘린더 3단계에서 이 줄 위에 일정 띠지를 겹쳐 그린다
            <View key={wi} className="flex-row border-t border-line px-1">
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
            </View>
          ))
        )}
      </View>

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

