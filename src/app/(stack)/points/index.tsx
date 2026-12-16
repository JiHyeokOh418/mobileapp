import { useState } from 'react';
import { ActivityIndicator, Pressable, SectionList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { PointHistory, PointHistoryTab } from '@/apis/points.api';
import Emoji from '@/components/common/Emoji';
import { EmptyView, ErrorView, LoadingView } from '@/components/common/StateView';
import TitleBar from '@/components/layout/TitleBar';
import { usePointHistories, usePointSummary } from '@/hooks/usePoints';
import { goBack } from '@/lib/navigation';
import { formatDate, formatMeridiemTime, groupByDay } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

const TABS = [
  { value: 'all', label: '전체' },
  { value: 'earn', label: '모은 포인트' },
  { value: 'spend', label: '쓴 포인트' },
] as const satisfies readonly { value: PointHistoryTab; label: string }[];

const TYPE_LABEL: Record<PointHistory['historyType'], string> = { earn: '포인트 적립', spend: '포인트 사용', cancel: '사용 취소' };

/** 내역 한 줄: 따로 떨어진 흰 카드 + 연노랑 타일 (적립·취소는 P 동전, 사용은 쇼핑백) */
function HistoryRow({ item }: { item: PointHistory }) {
  const minus = item.amount < 0;
  const amount = `${minus ? '' : '+'}${item.amount.toLocaleString()}P`;
  const title = item.reason ?? TYPE_LABEL[item.historyType];
  return (
    <View
      accessible
      accessibilityLabel={`${title}, ${amount}, 남은 포인트 ${item.balanceAfter}`}
      className="min-h-[56px] flex-row items-center gap-3 rounded-item border-[1.5px] border-line bg-surface px-3.5 py-2.5"
    >
      <View className="h-10 w-10 items-center justify-center rounded-button bg-chat-cream">
        <Emoji name={item.historyType === 'spend' ? 'shopping_bags' : 'point_coin'} size={28} />
      </View>
      <View className="flex-1">
        <Text className="font-noto-medium text-15 text-ink" numberOfLines={1}>
          {title}
        </Text>
        <Text className="mt-0.5 font-noto text-12 text-ink-muted">
          {formatMeridiemTime(item.createdAt)} · 남은 {item.balanceAfter.toLocaleString()}P
        </Text>
      </View>
      <Text className={cn('font-noto-bold text-13', minus ? 'text-warn-text' : 'text-accent-green')}>{amount}</Text>
    </View>
  );
}

/** 3칸 세그먼트 (흰 바탕 안 파랑 알약). ChipGroup 에 이 모양이 없어 이 화면에서만 쓴다 */
function Segment({ value, onChange }: { value: PointHistoryTab; onChange: (v: PointHistoryTab) => void }) {
  return (
    <View className="h-11 flex-row rounded-[22px] border border-line bg-surface p-[3px]" accessibilityRole="tablist">
      {TABS.map((t) => {
        const on = t.value === value;
        return (
          <Pressable
            key={t.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(t.value)}
            className={cn('flex-1 items-center justify-center rounded-[19px]', on && 'bg-primary')}
          >
            <Text className={cn('font-noto-bold text-13', on ? 'text-on-primary' : 'text-ink-sub')}>{t.label}</Text>
          </Pressable>
        );
      })}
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
      <View className="mt-3 flex-row items-center gap-3 rounded-card-lg border border-chat-cream bg-chat-cream p-5">
        <View className="flex-1 gap-2">
          <View className="h-[26px] flex-row items-center gap-1 self-start rounded-full bg-badge-point pl-1.5 pr-2.5">
            <Emoji name="point_coin" size={16} />
            <Text className="font-noto-bold text-12 text-ink">포인트</Text>
          </View>
          <Text className="font-noto text-12 text-ink-sub">지금 가진 포인트</Text>
          <Text className="font-noto-bold text-[32px] leading-[38px] text-accent-blue">
            {summary ? summary.pointBalance.toLocaleString() : '-'}
            <Text className="text-18">P</Text>
          </Text>
        </View>
        <Emoji name="money_bag" size={80} />
      </View>
      {/* 가정: 시안의 모은/쓴 포인트 합계는 API 에 없어 오늘·이번 달 모은 포인트로 보여 준다 */}
      <View className="mt-4 h-[72px] flex-row items-center rounded-card border border-line bg-surface">
        <View className="flex-1 items-center gap-0.5">
          <Text className="font-noto-bold text-18 text-accent-green">+{(summary?.earnedToday ?? 0).toLocaleString()}P</Text>
          <Text className="font-noto text-12 text-ink-sub">오늘 모은 포인트</Text>
        </View>
        <View className="h-10 w-px bg-divider" />
        <View className="flex-1 items-center gap-0.5">
          <Text className="font-noto-bold text-18 text-accent-green">+{(summary?.earnedThisMonth ?? 0).toLocaleString()}P</Text>
          <Text className="font-noto text-12 text-ink-sub">이번 달 모은 포인트</Text>
        </View>
      </View>
      <View className="mb-1 mt-4">
        <Segment value={tab} onChange={setTab} />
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
        sections={groupByDay(items, (item) => item.createdAt).map((g) => ({ key: g.key, title: formatDate(g.key), data: g.items }))}
        keyExtractor={(item) => String(item.historyId)}
        renderItem={({ item }) => <HistoryRow item={item} />}
        renderSectionHeader={({ section }) => (
          <Text className="mb-2 mt-5 font-noto text-12 text-ink-muted">{section.title}</Text>
        )}
        ItemSeparatorComponent={() => <View className="h-2" />}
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
        // 웹에서 SectionList contentContainerClassName 이 적용되지 않아 좌우 여백도 style 로 준다
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: insets.top + layout.screenPaddingTop, paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
