import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { CalendarDaySummary, CalendarSchedule } from '@/apis/calendar.api';
import WeatherIcon from '@/components/calendar/WeatherIcon';
import WeekScheduleBars from '@/components/calendar/WeekScheduleBars';
import BottomSheet from '@/components/common/BottomSheet';
import Emoji from '@/components/common/Emoji';
import ListRow from '@/components/common/ListRow';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import RecordDetailHeader from '@/components/record/RecordDetailHeader';
import ScheduleSheet from '@/components/record/ScheduleSheet';
import { PAPER_BORDER, PAPER_FILL, PAPER_ROW_SHADOW, PaperCard, PaperGrain } from '@/components/scene/paper';
import { scoreToWeather } from '@/constants/mypage';
import { useCalendarDay, useCalendarMonth, useMonthSchedules } from '@/hooks/useSchedule';
import { useTodaySceneId } from '@/hooks/useTodaySceneId';
import { goBack } from '@/lib/navigation';
import { formatDate, formatMeridiemTime, pad, shiftMonth, toDate, toDateKey, toMonthKey } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
/**
 * 캘린더 노트 색 (건강·마음 앱이라 붉은 계열 대신 주황).
 * 일요일 숫자도 빨강 대신 차분한 주황갈색, 고른 날은 숫자 뒤 연한 주황 동그라미
 */
const SUNDAY_TEXT = '#C27A45';
const SELECTED_BG = '#FCE3C2';
/** 달력 아래 안내 바탕 (연한 주황) */
const HINT_BG = '#FEF3E3';
const HOSPITAL_CHIP = { bg: '#FEF3E3', text: '#7A4A12' };
/** 노트 표지 아래 머리 높이: 하늘 띠 118 + 표지가 띠 아래로 나온 72 + 간격 */
const HEADER_HEIGHT = 118 + 72;
/** 그날 창이 닫히고 일정 창·다른 화면으로 넘어가기까지 (시트가 사라지는 시간) */
const SHEET_SWAP_DELAY = 300;
const ADD_SHADOW = '0px 8px 18px rgba(67, 128, 58, 0.25)';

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
        ? ''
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
      className="flex-1 items-center pt-1"
    >
      {/*
        날짜 숫자만 꾸민다 (칸 전체를 칠하거나 테두리를 두르면 위에 겹치는 일정 띠지와 부딪혀서):
        오늘 = 주황 동그라미 / 고른 날 = 연한 주황 동그라미 / 병원 가는 날 = 주황 테두리 동그라미
      */}
      <View
        className={cn(
          'h-6 w-6 items-center justify-center rounded-full',
          isToday && 'bg-book-calendar-spine',
          isHospital && 'border-[1.5px] border-book-calendar-spine',
        )}
        style={selected && !isToday ? { backgroundColor: SELECTED_BG } : undefined}
      >
        <Text
          className={cn('font-noto-bold text-12', textColor)}
          style={!isToday && !isFuture && weekday === 0 ? { color: SUNDAY_TEXT } : undefined}
        >
          {day}
        </Text>
      </View>
      {/* 마음 날씨는 칸 아래쪽에 (일정 띠지가 숫자 바로 아래를 쓰고, 띠지는 이 자리를 비워 둔다) */}
      {weather && (
        <View className="absolute bottom-1.5 items-center">
          <WeatherIcon id={weather.id} size={20} />
        </View>
      )}
    </Pressable>
  );
}

/** 월 이동: 36px 흰 둥근 버튼 + 남색 화살표 (상단 버튼들과 같은 색) */
function MonthButton({ icon, label, onPress }: { icon: 'chevron-back' | 'chevron-forward'; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      className="h-9 w-9 items-center justify-center rounded-full border border-line bg-surface active:opacity-70"
    >
      <Ionicons name={icon} size={18} color={colors['home-sky-ink']} />
    </Pressable>
  );
}

/** 그날 창 안 작은 구분 이름 (마음 날씨 / 일정 N / 마음 일기) */
function SheetLabel({ title }: { title: string }) {
  return <Text className="mb-2 mt-3.5 px-0.5 font-noto-bold text-12 text-ink-muted">{title}</Text>;
}

interface DayContentProps {
  day: string;
  onPressSchedule: (s: CalendarSchedule) => void;
  /** 창을 닫고 다른 화면으로 (마음 기록 상세 · 일기 쓰기) */
  onNavigate: (go: () => void) => void;
}

/**
 * 날짜를 누르면 뜨는 그날 창 내용: 마음 날씨 · 그날 일정(누르면 고치기) · 마음 일기 (GET /calendar/days/{day}).
 * 일일목표는 홈 '오늘의 작은 돌봄'·일일목표 화면에서 보므로 넣지 않는다
 */
function DayContent({ day, onPressSchedule, onNavigate }: DayContentProps) {
  const detail = useCalendarDay(day);
  const data = detail.data;

  if (detail.isPending) return <LoadingView />;
  if (detail.isError || !data) return <ErrorView onRetry={() => detail.refetch()} />;

  const weather = data.mood ? scoreToWeather(data.mood.score) : null;

  return (
    <View>
      <SheetLabel title="마음 날씨" />

      {/* 마음 기록: 있으면 상세(08)로, 없으면 안내 */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={weather ? `마음 날씨 ${weather.label}, 자세히 보기` : '마음 기록 보기'}
        onPress={() => onNavigate(() => router.push({ pathname: '/record/emotion/[date]', params: { date: day } }))}
        className="active:opacity-80"
      >
        {weather ? (
          <PaperCard radius={16} shadow={PAPER_ROW_SHADOW} innerClassName="flex-row items-center gap-3 p-4">
            <Image source={weather.image} style={{ width: 48, height: 48 }} />
            <View className="flex-1 gap-1.5">
              <Text className="font-noto-bold text-15 text-ink">{weather.label}</Text>
              {data.mood?.tag && (
                <View className="h-6 self-start justify-center rounded-full px-2.5" style={{ backgroundColor: HOSPITAL_CHIP.bg }}>
                  <Text className="font-noto-bold text-12 text-book-calendar-ink">{data.mood.tag}</Text>
                </View>
              )}
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.chevron} />
          </PaperCard>
        ) : (
          <PaperCard radius={16} shadow={PAPER_ROW_SHADOW} innerClassName="items-center gap-2.5 py-3">
            <Emoji name="spiral_calendar" size={40} />
            <Text className="font-noto text-14 text-ink-sub">마음 기록이 없어요</Text>
          </PaperCard>
        )}
      </Pressable>

      {/* 일정: 왼쪽 색 막대 + 제목·시간 + 종류 칩. 병원 일정(editable=false)은 고칠 수 없다 */}
      <SheetLabel title={data.schedules.length ? `일정 ${data.schedules.length}` : '일정'} />
      {data.schedules.length === 0 && <Text className="px-0.5 font-noto text-13 text-ink-muted">이날 일정이 없어요</Text>}
      <View className="gap-2">
        {data.schedules.map((s) => {
          const personal = s.scheduleType === 'personal';
          return (
            <Pressable
              key={s.scheduleId}
              accessibilityRole="button"
              accessibilityLabel={`${s.title}, ${formatMeridiemTime(s.startAt)}, ${personal ? '개인 일정' : '병원 일정'}`}
              disabled={!s.editable}
              onPress={() => onPressSchedule(s)}
              className="active:opacity-80"
            >
              <PaperCard radius={16} shadow={PAPER_ROW_SHADOW} innerClassName="min-h-14 flex-row items-center gap-3 px-3.5 py-2.5">
                <View className={cn('h-8 w-1 rounded-sm', personal ? 'bg-badge-point' : 'bg-book-calendar-spine')} />
                <View className="flex-1 gap-0.5">
                  <Text className="font-noto-medium text-15 text-ink">{s.title}</Text>
                  <Text className="font-noto text-12 text-ink-sub">{formatMeridiemTime(s.startAt) + (s.memo ? ` · ${s.memo}` : '')}</Text>
                </View>
                {/* 병원 칩은 붉은 기운 없이 연한 주황 */}
                <View
                  className={cn('h-6 justify-center rounded-full px-2.5', personal && 'bg-bar-personal')}
                  style={personal ? undefined : { backgroundColor: HOSPITAL_CHIP.bg }}
                >
                  <Text
                    className={cn('font-noto-bold text-12', personal && 'text-bar-personal-text')}
                    style={personal ? undefined : { color: HOSPITAL_CHIP.text }}
                  >
                    {personal ? '개인 일정' : '병원'}
                  </Text>
                </View>
              </PaperCard>
            </Pressable>
          );
        })}

      </View>

      <SheetLabel title="마음 일기" />
      <PaperCard radius={16} shadow={PAPER_ROW_SHADOW}>
        <ListRow
          icon="book-outline"
          title={data.diary ? '마음 일기' : '일기 쓰기'}
          subtitle={data.diary?.preview ?? '한 줄만 써도 충분해요'}
          onPress={() => onNavigate(() => router.push({ pathname: '/record/diary/[date]', params: { date: day } }))}
        />
      </PaperCard>
    </View>
  );
}

// 04 캘린더 (기록 탭 안, 2뎁스라 탭바 없음). 날짜를 누르면 그날 창이 뜬다. ?date=YYYY-MM-DD 로 들어오면 그 날 창을 연 채로 시작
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
  const sceneId = useTodaySceneId();
  // 노트 표지: 다가오는 병원 일정 D-day (이 달에 없으면 이 달 이름)
  const nextHospital = schedules.find((s) => s.scheduleType !== 'personal' && toDateKey(s.startAt) >= today);
  const dDay = nextHospital
    ? Math.round((toDate(toDateKey(nextHospital.startAt)).getTime() - toDate(today).getTime()) / 86_400_000)
    : null;

  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  /** 달력 위쪽 고정 영역: 하늘 띠 + 노트 표지 + 위 간격(16) + 월 이동 줄(52) + 위 여백·요일 줄(38) */
  const calendarTop = HEADER_HEIGHT + 16 + 52 + 38;
  // 칸 크기는 모든 달에 같게: 5주짜리 달이 첫 화면에 꽉 차는 높이로 고정 (6주짜리 달은 조금 스크롤)
  const rowHeight = Math.max(
    88,
    // 2뎁스 화면이라 탭바가 없어 탭바 높이는 빼지 않는다
    Math.floor((windowHeight - insets.top - calendarTop - insets.bottom) / 5),
  );

  /** 그날 창 (날짜를 누르면 아래에서 올라온다) */
  // ?date= 로 날짜를 정해서 들어오면 그날 창을 바로 연다
  const [dayOpen, setDayOpen] = useState(() => params.date !== undefined);
  // 창(Modal)이 닫히는 중에 다른 창을 열거나 화면을 옮기면 iOS 에서 겹쳐 막히므로, 닫히고 나서 한다
  const afterDayClose = (next: () => void) => {
    setDayOpen(false);
    setTimeout(next, SHEET_SWAP_DELAY);
  };
  // 달력이 첫 화면을 채워 하루 상세가 가려지므로, 날짜를 누르면 상세 위치로 스크롤한다
  const selectDay = (dateKey: string) => {
    setSelected(dateKey);
    setDayOpen(true);
  };


  return (
    <ScreenContainer>
      <RecordDetailHeader
        sceneId={sceneId}
        bookId="calendar"
        title="캘린더"
        onPressBack={() => goBack('/record')}
        headline={nextHospital ? `${dDay === 0 ? 'D-DAY' : `D-${dDay}`} ${nextHospital.title}` : `${m}월`}
        detail={nextHospital ? `${formatDate(nextHospital.startAt)} ${formatMeridiemTime(nextHospital.startAt)}` : '마음 날씨와 일정을 한눈에'}
      />

      <View className="mt-4 h-[52px] flex-row items-center justify-between px-1">
        <MonthButton icon="chevron-back" label="이전 달" onPress={() => setMonthKey((k) => shiftMonth(k, -1))} />
        <Text className="font-noto-bold text-18 text-ink" accessibilityRole="header">
          {y}년 {m}월
        </Text>
        <MonthButton icon="chevron-forward" label="다음 달" onPress={() => setMonthKey((k) => shiftMonth(k, 1))} />
      </View>

      {/* 달력: 날짜를 누르기 쉽게 화면 가로 끝까지 (좌우 여백·둥근 모서리 없이 위아래 줄만 있는 종이 띠) */}
      <View
        className="-mx-4 overflow-hidden border-y px-0.5 pb-3 pt-2.5"
        style={{ borderColor: PAPER_BORDER, backgroundImage: PAPER_FILL }}
      >
        <PaperGrain />
        <View className="h-7 flex-row items-center">
          {WEEKDAYS.map((w, i) => (
            <Text
              key={w}
              className={cn(
                'flex-1 text-center font-noto-bold text-12',
                i === 6 ? 'text-accent-blue' : i !== 0 && 'text-ink-sub',
              )}
              style={i === 0 ? { color: SUNDAY_TEXT } : undefined}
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
        <View className="mt-2.5 flex-row flex-wrap gap-3 px-3.5">
          <View className="flex-row items-center gap-1">
            <View className="h-3 w-3 rounded-full border-[1.5px] border-book-calendar-spine" />
            <Text className="font-noto text-12 text-ink-sub">병원 가는 날</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <View className="h-1.5 w-3.5 rounded-sm bg-bar-personal" />
            <Text className="font-noto text-12 text-ink-sub">개인 일정</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <View className="h-3 w-3 rounded-full bg-book-calendar-spine" />
            <Text className="font-noto text-12 text-ink-sub">오늘</Text>
          </View>
        </View>
      </View>

      {/* 일정 추가는 날짜를 눌러 뜨는 그날 창에서: 그걸 알려 주는 안내 */}
      <View className="mt-3.5 h-8 flex-row items-center justify-center gap-1.5 rounded-full px-3" style={{ backgroundColor: HINT_BG }}>
        <Ionicons name="hand-left-outline" size={14} color={colors['book-calendar-spine']} />
        <Text className="font-noto text-12 text-book-calendar-ink">
          날짜를 누르면 그날 기록을 보고 <Text className="font-noto-bold">일정을 추가</Text>할 수 있어요
        </Text>
      </View>

      {/* 그날 창: 마음 날씨 · 일정 · 마음 일기 + 일정 추가 */}
      <BottomSheet visible={dayOpen} onClose={() => setDayOpen(false)} title={`${formatDate(selected)}${selected === today ? ' · 오늘' : ''}`}>
        <DayContent day={selected} onPressSchedule={(s) => afterDayClose(() => setSheetSchedule(s))} onNavigate={afterDayClose} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="일정 추가"
          onPress={() => afterDayClose(() => setSheetSchedule(null))}
          className="mt-4 h-[52px] flex-row items-center justify-center gap-1.5 rounded-[18px] bg-primary active:opacity-85"
          style={{ boxShadow: ADD_SHADOW }}
        >
          <Ionicons name="add" size={20} color={colors['on-primary']} />
          <Text className="font-noto-bold text-16 text-on-primary">일정 추가</Text>
        </Pressable>
      </BottomSheet>
      <ScheduleSheet
        visible={sheetSchedule !== undefined}
        schedule={sheetSchedule ?? null}
        defaultDate={toDate(selected)}
        onClose={() => setSheetSchedule(undefined)}
      />
    </ScreenContainer>
  );
}

