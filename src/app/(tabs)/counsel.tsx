import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef } from 'react';
import { View } from 'react-native';

import CounselHistoryList from '@/components/counsel/CounselHistoryList';
import CounselRoomHero from '@/components/counsel/CounselRoomHero';
import CounselStatsCard from '@/components/counsel/CounselStatsCard';
import { COUNSEL_CARD_ERROR, COUNSEL_CARD_LOADING, getCounselCardCopy } from '@/components/counsel/counselAccessCopy';
import { DEFAULT_CHARACTER_LAYERS } from '@/components/character/characterProfile';
import ScreenContainer from '@/components/layout/ScreenContainer';
import { getCounselRoomTime } from '@/constants/counselRoom';
import { useCharacter } from '@/hooks/useCharacter';
import { useCounselHistory } from '@/hooks/useCounselHistory';
import { canEnterCounsel, getCounselAccess, useMainSession } from '@/hooks/useMainSession';
import { computeCounselStats, toCounselItems } from '@/lib/counselHistory';
import { formatDate, formatMeridiemTime } from '@/lib/time';

/** 상담 탭에 보여 줄 최근 기록 수 (나머지는 전체보기 = S1) */
const RECENT_COUNT = 3;

// 화면-05 대화 첫 화면 (AI 상담)
export default function Counsel() {
  const character = useCharacter().data;
  const mainSession = useMainSession();
  const { refetch } = mainSession;
  // 통계·목록은 지난 상담 기록(S1)과 같은 계산을 쓴다
  const history = useCounselHistory();
  const { refetch: refetchHistory } = history;
  const items = useMemo(() => toCounselItems(history.data ?? []), [history.data]);
  const stats = useMemo(() => computeCounselStats(items), [items]);

  // 탭에 다시 들어올 때(채팅에서 나와 세션이 끝났을 수 있음) 메인 세션을 다시 불러온다. 첫 진입은 useQuery 가 불러온다
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      void refetch();
      void refetchHistory();
    }, [refetch, refetchHistory]),
  );

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.navigate('/home');
  };

  const access = mainSession.isSuccess ? getCounselAccess(mainSession.data) : null;
  const canEnter = access ? canEnterCounsel(access) : false;
  let copy = COUNSEL_CARD_LOADING;
  if (access) copy = getCounselCardCopy(access);
  else if (mainSession.isError) copy = COUNSEL_CARD_ERROR;

  const handlePressCard = () => {
    // 화면을 띄워 둔 사이 마감이 지났을 수 있으므로 누르는 시점에 다시 판단한다. 들어갈 수 없으면 새로 불러온다
    if (mainSession.isSuccess && canEnterCounsel(getCounselAccess(mainSession.data))) {
      router.push('/counsel/today');
    } else {
      void refetch();
    }
  };

  return (
    <ScreenContainer>
      <CounselRoomHero
        // 방 창밖은 상담 세션 시간대 (세션이 없으면 지금 시각)
        time={getCounselRoomTime(mainSession.data?.sessionType)}
        copy={copy}
        showGreeting={access?.state === 'open' || access?.state === 'active'}
        isLive={canEnter}
        // 실패했을 때는 "다시 시도" 버튼으로 누를 수 있게 둔다
        canPress={canEnter || mainSession.isError}
        character={character ?? DEFAULT_CHARACTER_LAYERS}
        onPress={handlePressCard}
        onPressBack={handleBack}
        // 상담은 서버가 하루 일정으로 만든다 (새로 만드는 API 없음) → 오늘의 상담 카드와 같이 들어간다
        onPressNew={handlePressCard}
      />
      <View className="h-3" />
      <CounselStatsCard
        stats={[
          { key: 'monthly', value: history.isSuccess ? `${stats.monthCount}회` : '-', label: '이번 달 상담' },
          {
            key: 'avgDuration',
            value: stats.monthAvgMinutes == null ? '-' : `${stats.monthAvgMinutes}분`,
            label: '평균 상담 시간',
          },
          { key: 'streak', value: history.isSuccess ? `${stats.completedStreak}회` : '-', label: '연속 완료' },
        ]}
      />
      <View className="h-7" />
      <CounselHistoryList
        items={items.slice(0, RECENT_COUNT).map((item) => ({
          id: item.id,
          dateLabel: formatDate(item.startedAt),
          preview: `${formatMeridiemTime(item.startedAt)} · ${item.minutes}분 대화`,
          sessionType: item.sessionType,
          stoppedEarly: item.stoppedEarly,
        }))}
        onPressItem={(id) => router.push({ pathname: '/counsel/history/[id]', params: { id } })}
        onPressViewAll={() => router.push('/counsel/history')}
      />
    </ScreenContainer>
  );
}
