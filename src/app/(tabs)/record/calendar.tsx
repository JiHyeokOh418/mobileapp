import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import type { CalendarDaySummary, CalendarSchedule } from '@/apis/calendar.api';
import CheckCircle from '@/components/common/CheckCircle';
import ListRow from '@/components/common/ListRow';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import EmotionTag from '@/components/mypage/EmotionTag';
import ScheduleSheet from '@/components/record/ScheduleSheet';
import { MOOD_FACES, scoreToWeather, type MoodLevel } from '@/constants/mypage';
import { useCalendarDay, useCalendarMonth } from '@/hooks/useSchedule';
import { goBack } from '@/lib/navigation';
import { formatDate, formatMeridiemTime, shiftMonth, toDate, toDateKey, toMonthKey } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const LEGEND: MoodLevel[] = ['good', 'neutral', 'bad'];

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
  onPress: () => void;
}

function DayCell({ dateKey, weekday, today, summary, selected, onPress }: DayCellProps) {
  const day = Number(dateKey.slice(-2));
  const mood = summary?.moodLevel ?? null;
  const isToday = dateKey === today;
  const isFuture = dateKey > today;
  const isHospital = !!summary?.hasHospitalVisit;

  const textColor = isHospital
    ? 'text-hospital-text'
    : isToday
      ? 'text-primary'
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
      accessibilityLabel={[formatDate(dateKey), isToday && '오늘', mood && MOOD_FACES[mood].label, isHospital && '병원 가는 날']
        .filter(Boolean)
        .join(', ')}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn(
        'h-[49px] flex-1 overflow-hidden rounded-[10px] border',
        isHospital
          ? 'border-2 border-hospital bg-hospital-bg'
          : isToday || selected
            ? 'border-2 border-primary bg-soft-blue'
            : mood
              ? 'border-divider bg-cell-recorded'
              : 'border-divider bg-app',
      )}
    >
      <Text className={cn('absolute left-1 top-0.5 font-noto-bold text-13', textColor)}>{day}</Text>
      {isHospital && (
        // 좁은 화면(360)에서 두 자리 날짜와 겹치지 않게 12 + 오른쪽 2
        <View className="absolute right-0.5 top-1">
          <MaterialCommunityIcons name="stethoscope" size={12} color={colors.hospital} />
        </View>
      )}
      {mood && (
        <View className="absolute inset-x-0 bottom-0 items-center">
          <Image source={MOOD_FACES[mood].image} style={{ width: 33, height: 36 }} accessibilityIgnoresInvertColors />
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
          {data.mood && <Image source={MOOD_FACES[data.mood.level].image} style={{ width: 21, height: 23 }} />}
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

  return (
    <ScreenContainer contentClassName="px-5">
      <TitleBar
        title="캘린더"
        onPressBack={() => goBack('/record')}
        rightAction={{ icon: 'add', accessibilityLabel: '일정 추가', onPress: () => setSheetSchedule(null) }}
      />

      <View className="mt-4 rounded-sheet border border-line bg-surface px-[18px] pb-3 pt-3.5">
        <View className="h-8 flex-row items-center justify-between px-3">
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

        <View className="mt-4 flex-row gap-[4.5px]">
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
          <View className="mt-2.5 gap-[5px]">
            {buildWeeks(monthKey).map((week, wi) => (
              <View key={wi} className="flex-row gap-[4.5px]">
                {week.map((dateKey, di) =>
                  dateKey ? (
                    <DayCell
                      key={dateKey}
                      dateKey={dateKey}
                      weekday={di}
                      today={today}
                      summary={byDate.get(dateKey)}
                      selected={dateKey === selected}
                      onPress={() => setSelected(dateKey)}
                    />
                  ) : (
                    <View key={di} className="flex-1" />
                  ),
                )}
              </View>
            ))}
          </View>
        )}

        {/* 360 폭에서는 한 줄에 안 들어가 두 줄로 감김 */}
        <View className="-mx-0.5 mt-4 flex-row flex-wrap justify-between gap-x-2 gap-y-1.5 border-t border-divider pt-3">
          {LEGEND.map((level) => (
            <View key={level} className="flex-row items-center gap-1.5">
              <Image source={MOOD_FACES[level].image} style={{ width: 17, height: 18 }} />
              <Text className="font-noto text-12 text-ink-sub">{MOOD_FACES[level].label}</Text>
            </View>
          ))}
          <View className="flex-row items-center gap-1.5">
            <View className="h-[15px] w-[15px] rounded border-[1.5px] border-hospital bg-hospital-bg" />
            <Text className="font-noto text-12 text-ink-sub">병원 가는날</Text>
          </View>
        </View>
      </View>

      <DayDetail day={selected} onPressSchedule={setSheetSchedule} />
      <ScheduleSheet
        visible={sheetSchedule !== undefined}
        schedule={sheetSchedule ?? null}
        defaultDate={toDate(selected)}
        onClose={() => setSheetSchedule(undefined)}
      />
    </ScreenContainer>
  );
}

