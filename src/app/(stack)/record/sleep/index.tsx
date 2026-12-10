import { Ionicons } from '@expo/vector-icons';
import { Fragment, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { SleepRecord } from '@/apis/sleep.api';
import ListRow, { Card, PillAction, SectionHeader } from '@/components/common/ListRow';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import SleepRecordSheet from '@/components/record/SleepRecordSheet';
import { useSleepRecords } from '@/hooks/useSleep';
import { goBack } from '@/lib/navigation';
import { weekBars } from '@/lib/sleep';
import { formatDate, formatDuration, formatMeridiemTime, toDateKey } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

const RECENT_COUNT = 3;
/** 막대 최대 높이 = 10시간 */
const BAR_MAX_MINUTES = 600;

function MoonCircle({ size = 48 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size }} className="items-center justify-center rounded-full bg-selected">
      <Ionicons name="moon-outline" size={size * 0.45} color={colors.primary} />
    </View>
  );
}

// 화면-10 수면 기록 (S3)
export default function SleepScreen() {
  const query = useSleepRecords();
  const records = useMemo(() => query.data?.items ?? [], [query.data]);
  const [sheet, setSheet] = useState<{ record: SleepRecord | null } | null>(null);
  const [showAll, setShowAll] = useState(false);

  const todayKey = toDateKey(new Date());
  const lastNight = records.find((r) => r.recordDate === todayKey) ?? null;
  const week = useMemo(() => weekBars(records), [records]);
  const visible = showAll ? records : records.slice(0, RECENT_COUNT);

  // + 버튼: 오늘 기록이 있으면 고치기, 없으면 새로 (같은 날 1건)
  const openNew = () => setSheet({ record: lastNight });

  let body;
  if (query.isPending) body = <LoadingView />;
  else if (query.isError) body = <ErrorView onRetry={() => query.refetch()} />;
  else
    body = (
      <>
        {lastNight ? (
          <Card className="mt-4 flex-row items-center p-5">
            <View className="flex-1">
              <Text className="font-noto-medium text-14 text-ink">어젯밤 수면</Text>
              <Text className="mt-1 font-noto-bold text-[28px] leading-[38px] text-ink">{formatDuration(lastNight.sleepMinutes)}</Text>
              <Text className="mt-1 font-noto text-12 text-ink-sub">
                {formatMeridiemTime(lastNight.sleepAt)} 잠듦 · {formatMeridiemTime(lastNight.wakeAt)} 일어남
              </Text>
            </View>
            <MoonCircle />
          </Card>
        ) : (
          <Card className="mt-4 flex-row items-center gap-3 p-4">
            <MoonCircle />
            <View className="flex-1">
              <Text className="font-noto-bold text-15 text-ink">어젯밤 수면</Text>
              <Text className="mt-0.5 font-noto text-12 text-ink-sub">어젯밤 수면을 기록해 볼까요?</Text>
            </View>
            <PillAction label="기록하기" onPress={openNew} />
          </Card>
        )}

        <Card className="mt-3 p-5">
          <View className="flex-row items-center justify-between">
            <Text className="font-noto-medium text-14 text-ink">이번 주 수면</Text>
            {week.avg != null ? <Text className="font-noto text-12 text-ink-sub">평균 {formatDuration(week.avg)}</Text> : null}
          </View>
          <View className="mt-5 h-[110px] flex-row items-end justify-between px-2">
            {week.bars.map((bar) => (
              <View
                key={bar.key}
                className="w-5 items-center"
                accessible
                accessibilityLabel={`${bar.label}요일 ${bar.minutes == null ? '기록 없음' : formatDuration(bar.minutes)}`}
              >
                <View
                  className={cn('w-5 rounded-full', bar.minutes == null ? 'bg-placeholder' : 'bg-primary')}
                  style={{ height: bar.minutes == null ? 12 : Math.max(16, Math.min(1, bar.minutes / BAR_MAX_MINUTES) * 100) }}
                />
              </View>
            ))}
          </View>
          <View className="mt-2 flex-row justify-between px-2">
            {week.bars.map((bar) => (
              <Text key={bar.key} className={cn('w-5 text-center text-12', bar.isToday ? 'font-noto-bold text-primary' : 'font-noto text-ink-sub')}>
                {bar.label}
              </Text>
            ))}
          </View>
        </Card>

        <View className="mt-6">
          <SectionHeader
            title="지난 기록"
            right={
              records.length > RECENT_COUNT ? (
                <Pressable accessibilityRole="button" onPress={() => setShowAll((v) => !v)} hitSlop={8}>
                  <Text className="font-noto text-13 text-ink-sub">{showAll ? '접기' : '전체 보기 ›'}</Text>
                </Pressable>
              ) : null
            }
          />
        </View>
        {records.length === 0 ? (
          <Text className="mt-4 text-center font-noto text-14 text-ink-sub">아직 수면 기록이 없어요. 천천히 시작해도 괜찮아요</Text>
        ) : (
          <Card className="mt-3">
            {visible.map((r, i) => (
              <Fragment key={r.sleepId}>
                {i > 0 && <View className="mx-4 h-px bg-line" />}
                <ListRow
                  icon="moon-outline"
                  title={formatDate(r.recordDate)}
                  subtitle={`${formatMeridiemTime(r.sleepAt)} → ${formatMeridiemTime(r.wakeAt)}`}
                  right={<Text className="font-noto-bold text-15 text-ink">{formatDuration(r.sleepMinutes)}</Text>}
                  onPress={() => setSheet({ record: r })}
                />
              </Fragment>
            ))}
          </Card>
        )}
      </>
    );

  return (
    <ScreenContainer>
      <TitleBar
        title="수면 기록"
        onPressBack={() => goBack('/record')}
        rightAction={{ icon: 'add', accessibilityLabel: '수면 기록하기', onPress: openNew }}
      />
      {body}
      <SleepRecordSheet visible={sheet !== null} record={sheet?.record ?? null} onClose={() => setSheet(null)} />
    </ScreenContainer>
  );
}
