import { useQueryClient } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';

import CareList from '@/components/home/CareList';
import GreetingHeader from '@/components/home/GreetingHeader';
import HomeHero from '@/components/home/HomeHero';
import PointSummary from '@/components/home/PointSummary';
import WeekCard, { type WeekDay } from '@/components/home/WeekCard';
import { DEFAULT_CHARACTER_LAYERS } from '@/components/character/characterProfile';
import ScreenContainer from '@/components/layout/ScreenContainer';
import type { HomeSceneId } from '@/constants/homeScene';
import { scoreToWeather } from '@/constants/mypage';
import { usePendingFollowup } from '@/hooks/useCareRequest';
import { TODAY_CARE_TASK_QUERY_KEY, useTodayCareTasks } from '@/hooks/useCareTask';
import { useCharacter } from '@/hooks/useCharacter';
import { ME_QUERY_KEY, useMe } from '@/hooks/useMe';
import { MYPAGE_SUMMARY_QUERY_KEY, useMypageSummary } from '@/hooks/useMypage';
import { NOTIFICATIONS_QUERY_KEY, useNotifications } from '@/hooks/useNotifications';
import { useTodayMood } from '@/hooks/useRecord';
import { CALENDAR_QUERY_KEY, useCalendarMonth } from '@/hooks/useSchedule';
import { todayEmotionHref } from '@/lib/navigation';
import { checkPointGain } from '@/lib/pointGain';
import { toDate, toDateKey, toMonthKey, weekDateKeys } from '@/lib/time';

const WEEK_LABELS = ['월', '화', '수', '목', '금', '토', '일'];

/**
 * 이번 주 7칸.
 * [가정] "이번 주 함께한 날" API 가 없어, 달력(GET /calendar)에서 그날 기분 기록·일기·완료한 목표 중 하나라도 있으면 함께한 날로 본다.
 */
function useWeekDays(): WeekDay[] {
  const today = toDateKey(new Date());
  const keys = useMemo(() => weekDateKeys(today), [today]);
  const firstMonth = toMonthKey(keys[0]);
  const lastMonth = toMonthKey(keys[6]);
  const first = useCalendarMonth(firstMonth).data;
  // 주가 두 달에 걸칠 때만 다음 달도 부른다
  const last = useCalendarMonth(lastMonth, lastMonth !== firstMonth).data;

  return useMemo(() => {
    const done = new Set(
      [...(first?.days ?? []), ...(last?.days ?? [])]
        .filter((d) => d.moodScore !== null || d.hasDiary || d.goalCompleted > 0)
        .map((d) => d.date),
    );
    return keys.map((key, i) => ({
      key,
      label: WEEK_LABELS[i],
      date: toDate(key).getDate(),
      status: done.has(key) ? 'done' : key === today ? 'today' : 'upcoming',
      isSunday: i === 6,
    }));
  }, [first, last, keys, today]);
}

// 화면-03 홈
export default function Home() {
  const me = useMe();
  const character = useCharacter().data;
  // 서버가 그날 첫 /users/me 호출 때 '일일 접속'을 완료 처리하므로, 그 응답(성공·실패) 뒤에 일일목표를 조회한다
  const careTasks = useTodayCareTasks(me.isFetched).data;
  // 그날 첫 접속(일일 접속 10P)과, 다른 곳에서 놓친 포인트 획득을 홈에서 배너로 보여 준다
  useEffect(() => {
    if (careTasks) void checkPointGain({ data: careTasks });
  }, [careTasks]);
  const summary = useMypageSummary().data;
  const unreadCount = useNotifications().data?.pages[0]?.unreadCount ?? 0;
  const weekDays = useWeekDays();
  // 오늘 마음 기록(1~5점) → 홈 위쪽 날씨 장면. 기록이 없으면 새벽 하늘(none)
  const todayMood = useTodayMood().data;
  const sceneId: HomeSceneId = todayMood ? scoreToWeather(todayMood.moodScore).id : 'none';
  // 진료가 끝나고 선택(S10)이 남은 예약이 있으면 시트를 띄운다
  usePendingFollowup();

  // 탭 화면은 다른 화면에 다녀와도 다시 마운트되지 않고 캐시(5분)도 남아 있어서,
  // 상담·마음 기록·일기 등에서 미션을 달성하고 돌아와도 예전 값이 보인다.
  // 홈에 다시 들어올 때마다 일일목표와 포인트를 다시 불러온다 (첫 진입은 위 조회가 처리)
  const queryClient = useQueryClient();
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: TODAY_CARE_TASK_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: CALENDAR_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: MYPAGE_SUMMARY_QUERY_KEY });
      // 홈 탭은 다시 마운트되지 않으므로 종 아이콘 점(안 읽은 알림 수)도 돌아올 때마다 다시 불러온다
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    }, [queryClient]),
  );

  return (
    <ScreenContainer>
      <HomeHero
        sceneId={sceneId}
        header={
          <GreetingHeader
            tone="glass"
            // 마이페이지에서 정한 닉네임이 있으면 그것, 없으면 가입할 때 받은 이름
            name={summary?.profile.nickname ?? me.data?.name ?? null}
            profileImage={summary?.profile.profileImage ?? null}
            hasUnreadNotification={unreadCount > 0}
            onPressProfile={() => router.push('/mypage')}
            onPressNotification={() => router.push('/alarm')}
            onPressMenu={() => router.push('/menu')}
          />
        }
        characterName={character?.title ?? null}
        totalPoints={me.data?.pointBalance ?? null}
        character={character ?? DEFAULT_CHARACTER_LAYERS}
        // 들어갈 수 없는 시간이면 상담 화면이 안내 문구를 보여 준다
        onPressChat={() => router.push('/counsel/today')}
        onPressMood={() => router.push(todayEmotionHref())}
      />
      <View className="h-5" />
      {/* 설정의 '숫자·기록 현황 숨기기'를 켜면 함께한 날을 숨긴다 (마이페이지와 같게) */}
      <WeekCard days={weekDays} daysTogether={summary?.setting.hideStats ? null : (summary?.profile.daysTogether ?? null)} />
      <View className="h-5" />
      <CareList items={careTasks?.missions ?? []} onPressViewAll={() => router.push('/mission')} />
      <View className="h-2.5" />
      <PointSummary todayPoints={careTasks?.earnedToday ?? 0} onPressMyPoints={() => router.push('/points')} />
    </ScreenContainer>
  );
}
