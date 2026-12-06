import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import ScheduleSheet from '@/components/record/ScheduleSheet';
import { cn } from '@/lib/utils';
import {
  CALENDAR_TODAY,
  formatDateLabel,
  hospitalDates,
  MOOD_FACES,
  moodByDate,
  todayGoals,
  type MoodLevel,
} from '@/mocks/mood';
import { colors } from '@/theme';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const LEGEND: MoodLevel[] = ['good', 'normal', 'low'];

const pad = (n: number) => String(n).padStart(2, '0');

/** 해당 월을 주 단위로 자른 날짜 키 배열 (앞뒤 빈칸은 null) */
function buildWeeks(year: number, month: number) {
  const first = new Date(year, month - 1, 1).getDay();
  const days = new Date(year, month, 0).getDate();
  const cells: (string | null)[] = Array(first).fill(null);
  for (let d = 1; d <= days; d++) cells.push(`${year}-${pad(month)}-${pad(d)}`);
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

function DayCell({ dateKey, weekday }: { dateKey: string; weekday: number }) {
  const day = Number(dateKey.slice(-2));
  const mood = moodByDate[dateKey];
  const isToday = dateKey === CALENDAR_TODAY;
  const isFuture = dateKey > CALENDAR_TODAY;
  const isHospital = hospitalDates.has(dateKey);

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
      accessibilityLabel={[
        formatDateLabel(dateKey),
        isToday && '오늘',
        mood && MOOD_FACES[mood].label,
        isHospital && '병원 가는 날',
      ]
        .filter(Boolean)
        .join(', ')}
      accessibilityState={{ disabled: !mood }}
      // 기분 기록이 있는 날만 상세(08)로 이동
      disabled={!mood}
      onPress={() => router.push({ pathname: '/record/emotion/[date]', params: { date: dateKey } })}
      className={cn(
        'h-[49px] flex-1 overflow-hidden rounded-[10px] border',
        isHospital
          ? 'border-2 border-hospital bg-hospital-bg'
          : isToday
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

// 04 캘린더 (기록 탭 안, 탭바 유지)
export default function Calendar() {
  const [ym, setYm] = useState(() => {
    const [y, m] = CALENDAR_TODAY.split('-').map(Number);
    return { y, m };
  });
  const [goals, setGoals] = useState(todayGoals);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const doneCount = goals.filter((g) => g.done).length;

  const moveMonth = (delta: number) =>
    setYm(({ y, m }) => {
      const next = m + delta;
      return { y: y + Math.floor((next - 1) / 12), m: ((next + 11) % 12) + 1 };
    });

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/record');
  };

  return (
    <ScreenContainer contentClassName="px-5">
      <TitleBar
        title="캘린더"
        onPressBack={goBack}
        // S13 개인 일정 추가 (고치기는 캘린더가 GET /calendar/days/{day} 로 연결된 뒤 일정 목록에서 연다)
        rightAction={{ icon: 'add', accessibilityLabel: '일정 추가', onPress: () => setScheduleOpen(true) }}
      />

      <View className="mt-4 rounded-sheet border border-line bg-surface px-[18px] pb-3 pt-3.5">
        <View className="h-8 flex-row items-center justify-between px-3">
          <Pressable accessibilityRole="button" accessibilityLabel="이전 달" hitSlop={10} onPress={() => moveMonth(-1)}>
            <Ionicons name="chevron-back" size={20} color={colors.ink} />
          </Pressable>
          <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
            {ym.y}년 {ym.m}월
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="다음 달" hitSlop={10} onPress={() => moveMonth(1)}>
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

        <View className="mt-2.5 gap-[5px]">
          {buildWeeks(ym.y, ym.m).map((week, wi) => (
            <View key={wi} className="flex-row gap-[4.5px]">
              {week.map((dateKey, di) =>
                dateKey ? <DayCell key={dateKey} dateKey={dateKey} weekday={di} /> : <View key={di} className="flex-1" />,
              )}
            </View>
          ))}
        </View>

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

      <View className="mt-3.5 rounded-sheet border border-line bg-surface px-4 pb-[18px] pt-3.5">
        <View className="h-7 flex-row items-center justify-between">
          <Text className="font-noto-bold text-16 text-ink" accessibilityRole="header">
            {formatDateLabel(CALENDAR_TODAY)} · 오늘
          </Text>
          <View className="flex-row items-center gap-1.5">
            <Text className="font-noto-bold text-13 text-primary">
              목표 {doneCount} / {goals.length} 완료
            </Text>
            <Image source={MOOD_FACES.normal.image} style={{ width: 21, height: 23 }} />
          </View>
        </View>

        <View className="mt-2.5 gap-2">
          {goals.map((goal) => (
            <Pressable
              key={goal.id}
              accessibilityRole="checkbox"
              accessibilityLabel={`${goal.title}, ${goal.desc}`}
              accessibilityState={{ checked: goal.done }}
              // TODO: 목표 완료 API 연결
              onPress={() => setGoals((prev) => prev.map((g) => (g.id === goal.id ? { ...g, done: !g.done } : g)))}
              className="h-14 flex-row items-center gap-3.5 rounded-item bg-app px-3 active:opacity-80"
            >
              <View
                className={cn(
                  'h-[26px] w-[26px] items-center justify-center rounded-[7px]',
                  goal.done ? 'bg-primary' : 'border-2 border-unchecked bg-surface',
                )}
              >
                {goal.done && <Ionicons name="checkmark" size={18} color={colors['on-primary']} />}
              </View>
              <View className="flex-1 gap-px">
                <Text className="font-noto-bold text-14 text-ink">{goal.title}</Text>
                <Text className="font-noto text-12 text-ink-sub">{goal.desc}</Text>
              </View>
              <Text
                className={cn(
                  'overflow-hidden rounded-lg px-3 py-1 font-noto-bold text-12',
                  goal.done ? 'bg-tag-calm-bg text-tag-calm' : 'bg-line text-ink-sub',
                )}
              >
                {goal.done ? '완료' : '아직'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <ScheduleSheet visible={scheduleOpen} schedule={null} onClose={() => setScheduleOpen(false)} />
    </ScreenContainer>
  );
}
