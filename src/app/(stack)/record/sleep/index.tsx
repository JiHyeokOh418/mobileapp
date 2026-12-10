import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { SleepRecord } from '@/apis/sleep.api';
import { DEFAULT_CHARACTER_NAME } from '@/components/character/characterProfile';
import Emoji from '@/components/common/Emoji';
import { Card, SectionHeader } from '@/components/common/ListRow';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import RecordNoteBand from '@/components/record/RecordNoteBand';
import SleepRecordSheet from '@/components/record/SleepRecordSheet';
import { useCharacter } from '@/hooks/useCharacter';
import { useSleepRecords } from '@/hooks/useSleep';
import { goBack } from '@/lib/navigation';
import { weekBars } from '@/lib/sleep';
import { formatClock, formatDate, formatDuration, toDateKey } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

const RECENT_COUNT = 3;
/** 막대 최대 높이 = 10시간 */
const BAR_MAX_MINUTES = 600;

/** 지난 기록 한 줄: 따로 떨어진 카드 (연파랑 타일 + 달 3D 아이콘) */
function SleepRow({ record, onPress }: { record: SleepRecord; onPress: () => void }) {
  const duration = formatDuration(record.sleepMinutes);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${formatDate(record.recordDate)}, ${duration}`}
      onPress={onPress}
      className="min-h-[56px] flex-row items-center gap-3 rounded-item border-[1.5px] border-line bg-surface px-3.5 py-2.5 active:opacity-80"
    >
      <View className="h-10 w-10 items-center justify-center rounded-button bg-soft-blue">
        <Emoji name="crescent_moon" size={28} />
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="font-noto-medium text-15 text-ink">{formatDate(record.recordDate)}</Text>
        <Text className="font-noto text-12 text-ink-sub">
          {formatClock(record.sleepAt)} – {formatClock(record.wakeAt)}
        </Text>
      </View>
      <Text className="font-noto-bold text-13 text-accent-blue">{duration}</Text>
      <Ionicons name="chevron-forward" size={16} color={colors['ink-faint']} />
    </Pressable>
  );
}

// 화면-10 수면 기록 (S3)
export default function SleepScreen() {
  const query = useSleepRecords();
  const records = useMemo(() => query.data?.items ?? [], [query.data]);
  const [sheet, setSheet] = useState<{ record: SleepRecord | null } | null>(null);
  const [showAll, setShowAll] = useState(false);

  const characterName = useCharacter().data?.name ?? DEFAULT_CHARACTER_NAME;
  const nameTag = `${characterName} · ${new Date().getFullYear()}`;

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
          <View className="mt-4 flex-row items-center gap-4 rounded-card-lg border border-line-soft-blue bg-soft-blue p-5">
            <View className="flex-1 gap-1.5">
              <View className="h-7 flex-row items-center gap-1.5 self-start rounded-full border border-line bg-surface px-3">
                <View className="h-2 w-2 rounded-full bg-ongoing-dot" />
                <Text className="font-noto-bold text-12 text-ink">어젯밤 수면</Text>
              </View>
              <Text className="font-noto-bold text-[26px] leading-[34px] text-book-sleep-ink">{formatDuration(lastNight.sleepMinutes)}</Text>
              <Text className="font-noto text-12 text-ink-sub">
                {formatClock(lastNight.sleepAt)} 잠들고 {formatClock(lastNight.wakeAt)} 일어났어요
              </Text>
            </View>
            <Emoji name="crescent_moon" size={72} />
          </View>
        ) : (
          <Card className="mt-4 flex-row items-center gap-3 p-4">
            <Emoji name="crescent_moon" size={32} />
            <Text className="flex-1 font-noto-bold text-15 text-ink">어젯밤 수면을 기록해 볼까요?</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="기록하기"
              onPress={openNew}
              className="h-11 items-center justify-center rounded-button bg-primary px-[18px] active:opacity-85"
            >
              <Text className="font-noto-bold text-14 text-on-primary">기록하기</Text>
            </Pressable>
          </Card>
        )}

        <View className="mt-4">
          <SectionHeader
            title="이번 주 수면"
            caption="하루하루 얼마나 잤는지 볼 수 있어요"
            right={week.avg != null ? <Text className="font-noto text-12 text-ink-sub">평균 {formatDuration(week.avg)}</Text> : null}
          />
        </View>
        <Card className="mt-2 px-4 pb-3 pt-4">
          <View className="h-[120px] flex-row items-end gap-2">
            {week.bars.map((bar) => (
              <View
                key={bar.key}
                className={cn(
                  'flex-1 rounded-[6px]',
                  bar.minutes == null ? 'bg-divider' : bar.isToday ? 'bg-book-sleep-spine' : 'bg-book-sleep',
                )}
                style={{ height: bar.minutes == null ? '8%' : `${Math.max(12, Math.min(1, bar.minutes / BAR_MAX_MINUTES) * 100)}%` }}
                accessible
                accessibilityLabel={`${bar.label}요일 ${bar.minutes == null ? '기록 없음' : formatDuration(bar.minutes)}`}
              />
            ))}
          </View>
          <View className="mt-2 flex-row gap-2">
            {week.bars.map((bar) => (
              <Text
                key={bar.key}
                className={cn('flex-1 text-center text-12', bar.isToday ? 'font-noto-bold text-book-sleep-ink' : 'font-noto text-ink-sub')}
              >
                {bar.label}
              </Text>
            ))}
          </View>
        </Card>

        <View className="mt-4">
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
          <Card className="mt-2 items-center px-4 py-5">
            <Text className="text-center font-noto text-14 leading-[22px] text-ink-sub">
              {'아직 수면 기록이 없어요.\n천천히 시작해도 괜찮아요'}
            </Text>
          </Card>
        ) : (
          <View className="mt-2 gap-2">
            {visible.map((r) => (
              <SleepRow key={r.sleepId} record={r} onPress={() => setSheet({ record: r })} />
            ))}
          </View>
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
      <RecordNoteBand id="sleep" tag="수면 노트" sub="밤마다 쌓이는 나의 잠" nameTag={nameTag} />
      {body}
      <SleepRecordSheet visible={sheet !== null} record={sheet?.record ?? null} onClose={() => setSheet(null)} />
    </ScreenContainer>
  );
}
