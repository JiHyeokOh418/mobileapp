import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { SleepRecord } from '@/apis/sleep.api';
import Emoji from '@/components/common/Emoji';
import { SectionHeader } from '@/components/common/ListRow';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import RecordDetailHeader, { GlassRoundButton } from '@/components/record/RecordDetailHeader';
import SleepRecordSheet from '@/components/record/SleepRecordSheet';
import SleepWeekChart from '@/components/record/SleepWeekChart';
import { PAPER_ROW_SHADOW, PaperCard } from '@/components/scene/paper';
import { useSleepRecords } from '@/hooks/useSleep';
import { useTodaySceneId } from '@/hooks/useTodaySceneId';
import { goBack } from '@/lib/navigation';
import { weekBars } from '@/lib/sleep';
import { formatClock, formatDate, formatDuration, toDateKey } from '@/lib/time';
import { colors } from '@/theme';

const RECENT_COUNT = 3;
/** 수면 노트 연한 바탕 (평균 칩) */
const SLEEP_SOFT = '#EEF4FC';

/** 지난 기록 한 줄: 크림 종이 줄 카드 (날짜 · 잠든–일어난 시각 · 잔 시간) */
function SleepRow({ record, onPress }: { record: SleepRecord; onPress: () => void }) {
  const duration = formatDuration(record.sleepMinutes);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${formatDate(record.recordDate)}, ${duration}`} onPress={onPress} className="active:opacity-80">
      <PaperCard radius={16} shadow={PAPER_ROW_SHADOW} innerClassName="min-h-[58px] flex-row items-center gap-3 px-3.5 py-2.5">
        <View className="flex-1 gap-0.5">
          <Text className="font-noto-medium text-15 text-ink">{formatDate(record.recordDate)}</Text>
          <Text className="font-noto text-12 text-ink-sub">
            {formatClock(record.sleepAt)} – {formatClock(record.wakeAt)}
          </Text>
        </View>
        <Text className="font-noto-bold text-13 text-book-sleep-spine">{duration}</Text>
        <Ionicons name="chevron-forward" size={16} color={colors['ink-faint']} />
      </PaperCard>
    </Pressable>
  );
}

// 화면-10 수면 기록 (S3)
export default function SleepScreen() {
  const query = useSleepRecords();
  const records = useMemo(() => query.data?.items ?? [], [query.data]);
  const [sheet, setSheet] = useState<{ record: SleepRecord | null } | null>(null);
  const [showAll, setShowAll] = useState(false);

  const sceneId = useTodaySceneId();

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
        {/* 어젯밤 수면은 위 노트 표지에 크게 보여 준다. 기록이 없을 때만 기록하기 안내 */}
        {!lastNight && (
          <PaperCard className="mt-4" innerClassName="flex-row items-center gap-3 p-4">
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
          </PaperCard>
        )}

        <View className="mt-5">
          <SectionHeader
            title="이번 주 수면"
            right={
              week.avg != null ? (
                // 수면 노트 연파랑 칩 (soft-blue 토큰은 초록 테마로 바뀌어 직접 준다)
                <View className="rounded-full px-2.5 py-[3px]" style={{ backgroundColor: SLEEP_SOFT }}>
                  <Text className="font-noto-bold text-12 text-book-sleep-ink">평균 {formatDuration(week.avg)}</Text>
                </View>
              ) : null
            }
          />
        </View>
        <PaperCard className="mt-2.5" innerClassName="px-4 pb-3 pt-4">
          <SleepWeekChart bars={week.bars} />
        </PaperCard>

        <View className="mt-5">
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
          <PaperCard className="mt-2.5" innerClassName="items-center px-4 py-5">
            <Text className="text-center font-noto text-14 leading-[22px] text-ink-sub">
              {'아직 수면 기록이 없어요.\n천천히 시작해도 괜찮아요'}
            </Text>
          </PaperCard>
        ) : (
          <View className="mt-2.5 gap-2">
            {visible.map((r) => (
              <SleepRow key={r.sleepId} record={r} onPress={() => setSheet({ record: r })} />
            ))}
          </View>
        )}
      </>
    );

  return (
    <ScreenContainer>
      <RecordDetailHeader
        sceneId={sceneId}
        bookId="sleep"
        title="수면 기록"
        onPressBack={() => goBack('/record')}
        right={
          <GlassRoundButton accessibilityLabel="수면 기록하기" onPress={openNew}>
            <Ionicons name="add" size={22} color={colors['home-sky-ink']} />
          </GlassRoundButton>
        }
        headline={lastNight ? formatDuration(lastNight.sleepMinutes) : '어젯밤 수면'}
        detail={
          lastNight
            ? `어젯밤 ${formatClock(lastNight.sleepAt)} 잠들고 ${formatClock(lastNight.wakeAt)} 일어났어요`
            : '아직 기록이 없어요'
        }
      />
      {body}
      <SleepRecordSheet visible={sheet !== null} record={sheet?.record ?? null} onClose={() => setSheet(null)} />
    </ScreenContainer>
  );
}
