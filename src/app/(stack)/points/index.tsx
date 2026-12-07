import { useState } from 'react';
import { ActivityIndicator, SectionList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { PointHistory, PointHistoryTab } from '@/apis/points.api';
import { ChipGroup } from '@/components/common/Chip';
import { IconTile } from '@/components/common/ListRow';
import { EmptyView, ErrorView, LoadingView } from '@/components/common/StateView';
import TitleBar from '@/components/layout/TitleBar';
import { usePointHistories, usePointSummary } from '@/hooks/usePoints';
import { goBack } from '@/lib/navigation';
import { formatDate, formatMeridiemTime, toDateKey } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

const TABS = [
  { value: 'all', label: '전체' },
  { value: 'earn', label: '모은 포인트' },
  { value: 'spend', label: '쓴 포인트' },
] as const satisfies readonly { value: PointHistoryTab; label: string }[];

const TYPE_LABEL: Record<PointHistory['historyType'], string> = { earn: '포인트 적립', spend: '포인트 사용', cancel: '사용 취소' };

/** 날짜별 묶음 (최신순 유지) */
function groupByDay(items: PointHistory[]) {
  const sections: { key: string; title: string; data: PointHistory[] }[] = [];
  for (const item of items) {
    const key = toDateKey(item.createdAt);
    const last = sections[sections.length - 1];
    if (last?.key === key) last.data.push(item);
    else sections.push({ key, title: formatDate(key), data: [item] });
  }
  return sections;
}

function HistoryRow({ item }: { item: PointHistory }) {
  const minus = item.historyType === 'spend';
  const amount = `${minus ? '-' : '+'}${item.amount.toLocaleString()}P`;
  const title = item.reason ?? TYPE_LABEL[item.historyType];
  return (
    <View
      accessible
      accessibilityLabel={`${title}, ${amount}, 남은 포인트 ${item.balanceAfter}`}
      className="min-h-[64px] flex-row items-center gap-3 border-x border-line bg-surface px-4 py-3"
    >
      <IconTile icon={minus ? 'bag-handle-outline' : 'sparkles-outline'} />
      <View className="flex-1">
        <Text className="font-noto-medium text-15 text-ink" numberOfLines={1}>
          {title}
        </Text>
        <Text className="mt-0.5 font-noto text-12 text-ink-muted">
          {formatMeridiemTime(item.createdAt)} · 남은 {item.balanceAfter.toLocaleString()}P
        </Text>
      </View>
      <Text className={cn('font-noto-bold text-15', minus ? 'text-ink-sub' : 'text-accent-blue')}>{amount}</Text>
    </View>
  );
}

// 화면-19 포인트 내역: 요약 GET /points, 목록 GET /points/histories (아래로 내리면 더 불러오기)
export default function PointHistoryScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<PointHistoryTab>('all');
  const summary = usePointSummary().data;
  const histories = usePointHistories(tab);
  const items = histories.data?.pages.flatMap((p) => p.items) ?? [];

  const header = (
    <>
      <TitleBar title="포인트 내역" onPressBack={() => goBack()} />
      <View className="mt-4 rounded-card-lg border border-line bg-surface px-4 py-4">
        <Text className="font-noto text-12 text-ink-sub">지금 가진 포인트</Text>
        <Text className="mt-1 font-noto-bold text-22 text-ink">
          {summary ? `${summary.pointBalance.toLocaleString()}P` : '-'}
        </Text>
        <View className="mt-3 flex-row gap-4 border-t border-divider pt-3">
          <Text className="font-noto text-13 text-ink-sub">
            오늘 <Text className="font-noto-bold text-primary">+{summary?.earnedToday ?? 0}P</Text>
          </Text>
          <Text className="font-noto text-13 text-ink-sub">
            이번 달 <Text className="font-noto-bold text-primary">+{summary?.earnedThisMonth ?? 0}P</Text>
          </Text>
        </View>
      </View>
      <View className="mb-1 mt-5">
        <ChipGroup options={TABS} value={tab} onChange={setTab} />
      </View>
    </>
  );

  let empty: React.JSX.Element | undefined;
  if (histories.isPending) empty = <LoadingView />;
  else if (histories.isError) empty = <ErrorView onRetry={() => histories.refetch()} />;
  else if (items.length === 0) empty = <EmptyView message="아직 포인트 내역이 없어요" />;

  return (
    <View className="flex-1 bg-app">
      <SectionList
        sections={groupByDay(items)}
        keyExtractor={(item) => String(item.historyId)}
        // 날짜 묶음 하나가 카드 하나: 첫 줄은 위 모서리, 마지막 줄은 아래 모서리를 둥글게
        renderItem={({ item, index, section }) => (
          <View
            className={cn(
              'overflow-hidden',
              index === 0 && 'rounded-t-card border-t border-line',
              index === section.data.length - 1 && 'rounded-b-card border-b border-line',
            )}
          >
            <HistoryRow item={item} />
          </View>
        )}
        renderSectionHeader={({ section }) => (
          <Text className="mb-2 mt-5 font-noto text-12 text-ink-muted">{section.title}</Text>
        )}
        ItemSeparatorComponent={() => (
          <View className="border-x border-line bg-surface">
            <View className="mx-4 h-px bg-line" />
          </View>
        )}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={
          histories.isFetchingNextPage ? <ActivityIndicator className="my-4" color={colors.primary} /> : undefined
        }
        onEndReached={() => {
          if (histories.hasNextPage && !histories.isFetchingNextPage) void histories.fetchNextPage();
        }}
        onEndReachedThreshold={0.4}
        contentContainerClassName="px-4"
        contentContainerStyle={{ paddingTop: insets.top + layout.screenPaddingTop, paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
