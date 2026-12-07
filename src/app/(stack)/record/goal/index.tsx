import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { ErrorView, LoadingView } from '@/components/common/StateView';
import CareList from '@/components/home/CareList';
import PointSummary from '@/components/home/PointSummary';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import { useTodayCareTasks } from '@/hooks/useCareTask';
import { goBack } from '@/lib/navigation';
import { formatDate } from '@/lib/time';

// 화면-13 일일목표 (GET /care-tasks/today). 완료는 서버가 각 기능에서 자동 처리하므로 보여 주기만 한다.
// "이번 주" 막대 카드는 주간 달성 API 가 없어 넣지 않았다.
export default function DailyGoal() {
  const careTasks = useTodayCareTasks();
  const data = careTasks.data;

  let body;
  if (careTasks.isPending) body = <LoadingView />;
  else if (careTasks.isError || !data) body = <ErrorView onRetry={() => careTasks.refetch()} />;
  else {
    const ratio = data.totalCount ? data.completedCount / data.totalCount : 0;
    body = (
      <>
        <View className="mt-4 rounded-card-lg border border-line bg-surface px-4 py-4">
          <Text className="font-noto text-12 text-ink-sub">{formatDate(data.today)}</Text>
          <Text className="mt-1 font-noto-bold text-17 text-ink">
            오늘 목표 <Text className="text-primary">{data.completedCount}</Text> / {data.totalCount}
          </Text>
          <View
            className="mt-3 h-2 overflow-hidden rounded-full bg-today"
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: data.totalCount, now: data.completedCount }}
          >
            <View className="h-2 rounded-full bg-primary" style={{ width: `${ratio * 100}%` }} />
          </View>
          {data.bonusPoint !== null && (
            <Text className="mt-2 font-noto text-12 text-ink-sub">
              {data.bonusReceived ? `모두 완료 보너스 +${data.bonusPoint}P를 받았어요` : `모두 하면 보너스 +${data.bonusPoint}P`}
            </Text>
          )}
        </View>
        <View className="h-5" />
        <CareList items={data.missions} />
        <View className="h-2.5" />
        <PointSummary todayPoints={data.earnedToday} onPressMyPoints={() => router.push('/points')} />
      </>
    );
  }

  return (
    <ScreenContainer>
      <TitleBar title="일일목표" onPressBack={() => goBack()} />
      {body}
    </ScreenContainer>
  );
}
