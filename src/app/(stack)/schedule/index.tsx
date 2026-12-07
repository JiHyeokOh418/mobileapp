import { Fragment, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { CalendarSchedule } from '@/apis/calendar.api';
import { Card } from '@/components/common/ListRow';
import { EmptyView, ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import ScheduleSheet from '@/components/record/ScheduleSheet';
import HospitalScheduleSheet from '@/components/schedule/HospitalScheduleSheet';
import NextVisitCard from '@/components/schedule/NextVisitCard';
import ScheduleRow from '@/components/schedule/ScheduleRow';
import { useScheduleList } from '@/hooks/useSchedule';
import { goBack } from '@/lib/navigation';
import { dayHeaderLabel, groupByDay } from '@/lib/time';
import { cn } from '@/lib/utils';

type Tab = 'upcoming' | 'past';
const TABS: { value: Tab; label: string }[] = [
  { value: 'upcoming', label: '다가오는 일정' },
  { value: 'past', label: '지난 일정' },
];

/** 구분 탭 (흰 알약 틀 안의 두 칸) */
function Segmented({ value, onChange }: { value: Tab; onChange: (v: Tab) => void }) {
  return (
    <View className="flex-row rounded-full border border-line bg-surface p-1" accessibilityRole="tablist">
      {TABS.map((t) => {
        const on = t.value === value;
        return (
          <Pressable
            key={t.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(t.value)}
            className={cn('h-9 flex-1 items-center justify-center rounded-full', on && 'bg-primary')}
          >
            <Text className={cn('text-14', on ? 'font-noto-bold text-on-primary' : 'font-noto-medium text-ink-sub')}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// 화면-20 일정 (E1): 다음 진료 + 다가오는/지난 일정 목록
export default function Schedule() {
  const list = useScheduleList();
  const [tab, setTab] = useState<Tab>('upcoming');
  // 개인 일정 추가(null)·고치기 시트 / 병원 일정 상세 시트
  const [editing, setEditing] = useState<CalendarSchedule | null | undefined>(undefined);
  const [hospital, setHospital] = useState<CalendarSchedule | null>(null);

  const open = (s: CalendarSchedule) => (s.editable ? setEditing(s) : setHospital(s));
  const items = tab === 'upcoming' ? list.upcoming : list.past;

  let body;
  if (list.isPending) body = <LoadingView />;
  else if (list.isError) body = <ErrorView onRetry={list.refetch} />;
  else if (!items.length)
    body =
      tab === 'upcoming' ? (
        <EmptyView message="다가오는 일정이 없어요" actionLabel="+ 일정 추가하기" onAction={() => setEditing(null)} />
      ) : (
        // [가정] 시안에 없는 문구
        <EmptyView message="지난 일정이 없어요" />
      );
  else
    body = groupByDay(items, (s) => s.startAt).map((g) => (
      <View key={g.key} className="gap-2">
        <Text className="px-1 font-noto text-12 text-ink-sub">{dayHeaderLabel(g.key)}</Text>
        <Card>
          {g.items.map((s, i) => (
            <Fragment key={s.scheduleId}>
              {i > 0 && <View className="mx-4 h-px bg-line" />}
              <ScheduleRow schedule={s} onPress={() => open(s)} />
            </Fragment>
          ))}
        </Card>
      </View>
    ));

  return (
    <ScreenContainer contentClassName="gap-4 pb-10">
      <TitleBar
        title="일정"
        onPressBack={() => goBack('/home')}
        rightAction={{ icon: 'add', accessibilityLabel: '일정 추가', onPress: () => setEditing(null) }}
      />
      {list.nextVisit ? <NextVisitCard schedule={list.nextVisit} onPress={() => setHospital(list.nextVisit)} /> : null}
      <Segmented value={tab} onChange={setTab} />
      {body}
      <ScheduleSheet visible={editing !== undefined} schedule={editing ?? null} onClose={() => setEditing(undefined)} />
      <HospitalScheduleSheet schedule={hospital} onClose={() => setHospital(null)} />
    </ScreenContainer>
  );
}
