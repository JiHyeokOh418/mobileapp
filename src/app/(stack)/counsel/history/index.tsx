import { router } from 'expo-router';
import { Fragment, useMemo } from 'react';
import { Text, View } from 'react-native';

import ListRow, { Card, GrayTag } from '@/components/common/ListRow';
import { EmptyView, ErrorView, LoadingView } from '@/components/common/StateView';
import SessionTypePill from '@/components/counsel/SessionTypePill';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import { useCounselHistory } from '@/hooks/useCounselHistory';
import { computeCounselStats, groupByMonth, toCounselItems } from '@/lib/counselHistory';
import { goBack } from '@/lib/navigation';
import { formatDate, formatMeridiemTime } from '@/lib/time';

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 rounded-card border border-line bg-surface px-3 py-3" accessible accessibilityLabel={`${label} ${value}`}>
      <Text className="font-noto text-12 text-ink-sub">{label}</Text>
      <Text className="mt-1 font-noto-bold text-20 text-ink">{value}</Text>
    </View>
  );
}

// 화면-07 지난 상담 기록 (S1)
export default function CounselHistory() {
  const history = useCounselHistory();
  const items = useMemo(() => toCounselItems(history.data ?? []), [history.data]);
  const stats = useMemo(() => computeCounselStats(items), [items]);
  const groups = useMemo(() => groupByMonth(items), [items]);

  let body;
  if (history.isPending) body = <LoadingView />;
  else if (history.isError) body = <ErrorView onRetry={() => history.refetch()} />;
  else if (items.length === 0)
    body = <EmptyView message="아직 지난 상담이 없어요" actionLabel="마음이와 대화하기" onAction={() => router.replace('/counsel')} />;
  else
    body = (
      <>
        <View className="mt-4 flex-row gap-2">
          <StatBox label="이번 달 상담" value={`${stats.monthCount}회`} />
          <StatBox label="평균 상담 시간" value={stats.monthAvgMinutes == null ? '-' : `${stats.monthAvgMinutes}분`} />
          <StatBox label="연속 완료" value={`${stats.completedStreak}회`} />
        </View>
        {groups.map((group) => (
          <Fragment key={group.key}>
            <Text className="mb-2 mt-5 font-noto text-12 text-ink-muted">{group.label}</Text>
            <Card>
              {group.items.map((item, i) => (
                <Fragment key={item.id}>
                  {i > 0 && <View className="mx-4 h-px bg-line" />}
                  <ListRow
                    emoji="speech_balloon_blue"
                    title={formatDate(item.startedAt)}
                    titleSuffix={
                      <>
                        <SessionTypePill sessionType={item.sessionType} />
                        {item.stoppedEarly && <GrayTag label="중간 종료" />}
                      </>
                    }
                    subtitle={`${formatMeridiemTime(item.startedAt)} · ${item.minutes}분 대화`}
                    onPress={() => router.push({ pathname: '/counsel/history/[id]', params: { id: item.id } })}
                  />
                </Fragment>
              ))}
            </Card>
          </Fragment>
        ))}
      </>
    );

  return (
    <ScreenContainer>
      <TitleBar title="지난 상담 기록" onPressBack={() => goBack('/counsel')} />
      {body}
    </ScreenContainer>
  );
}
