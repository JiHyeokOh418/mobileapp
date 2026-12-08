import { useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { SCHEDULE_MEMO_MAX, SCHEDULE_TITLE_MAX, type CalendarSchedule } from '@/apis/calendar.api';
import BottomSheet from '@/components/common/BottomSheet';
import { PrimaryButton, TextButton } from '@/components/common/Buttons';
import { ChipGroup } from '@/components/common/Chip';
import DateTimeField from '@/components/common/DateTimeField';
import TextField from '@/components/common/TextField';
import { useSaveSchedule } from '@/hooks/useSchedule';
import { toDateKey } from '@/lib/time';

type Remind = 'none' | '10' | '60' | '1440';
const REMIND_OPTIONS = [
  { value: 'none', label: '없음' },
  { value: '10', label: '10분 전' },
  { value: '60', label: '1시간 전' },
  { value: '1440', label: '하루 전' },
] as const;

interface ScheduleSheetProps {
  visible: boolean;
  /** 고칠 개인 일정. null 이면 새 일정 */
  schedule: CalendarSchedule | null;
  /** 새 일정의 기본 날짜 */
  defaultDate?: Date;
  onClose: () => void;
}

/** 날짜 + 시각 → 하나의 Date */
const combine = (day: Date, time: Date) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate(), time.getHours(), time.getMinutes());

function remindOf(s: CalendarSchedule | null): Remind {
  if (!s?.remindAt) return 'none';
  const diff = String(Math.round((new Date(s.startAt).getTime() - new Date(s.remindAt).getTime()) / 60000));
  return REMIND_OPTIONS.some((o) => o.value === diff) ? (diff as Remind) : 'none';
}

/** S13 일정 추가 / 고치기 시트 (개인 일정만) */
export default function ScheduleSheet({ visible, schedule, defaultDate, onClose }: ScheduleSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title={schedule ? '일정 고치기' : '일정 추가'}>
      <Form schedule={schedule} defaultDate={defaultDate} onClose={onClose} />
    </BottomSheet>
  );
}

function Form({ schedule, defaultDate, onClose }: Omit<ScheduleSheetProps, 'visible'>) {
  // 새 일정의 기본 시작은 다음 정각 (자정을 넘으면 날짜도 다음 날)
  const [nextHour] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1, 0, 0, 0);
    return d;
  });
  const [title, setTitle] = useState(schedule?.title ?? '');
  const [day, setDay] = useState(() => (schedule ? new Date(schedule.startAt) : (defaultDate ?? nextHour)));
  const [start, setStart] = useState(() => (schedule ? new Date(schedule.startAt) : nextHour));
  const [end, setEnd] = useState<Date | null>(() => (schedule?.endAt ? new Date(schedule.endAt) : null));
  /** 여러 날 일정의 끝 날짜 (없으면 시작과 같은 날) */
  const [endDay, setEndDay] = useState<Date | null>(() =>
    schedule?.endAt && toDateKey(schedule.endAt) !== toDateKey(schedule.startAt) ? new Date(schedule.endAt) : null,
  );
  const [remind, setRemind] = useState<Remind>(() => remindOf(schedule));
  const [memo, setMemo] = useState(schedule?.memo ?? '');
  const { create, update, remove } = useSaveSchedule();

  const startAt = combine(day, start);
  // 끝 날짜만 고르면 그날 하루 끝(23:59)까지, 끝 시각만 고르면 시작과 같은 날
  const endAt = end || endDay ? combine(endDay ?? day, end ?? new Date(0, 0, 0, 23, 59)) : null;
  const endDayError = endDay && toDateKey(endDay) < toDateKey(day) ? '끝 날짜가 시작 날짜보다 빨라요. 다시 확인해 주세요' : null;
  const endError =
    endDayError ?? (endAt && endAt <= startAt ? '끝 시각이 시작 시각보다 빨라요. 다시 확인해 주세요' : null);
  const canSave = title.trim().length > 0 && !endError;
  const saving = create.isPending || update.isPending;
  const failed = create.isError || update.isError || remove.isError;

  const save = () => {
    if (!canSave) return;
    const input = {
      title: title.trim(),
      startAt: startAt.toISOString(),
      endAt: endAt ? endAt.toISOString() : null,
      remindAt: remind === 'none' ? null : new Date(startAt.getTime() - Number(remind) * 60000).toISOString(),
      memo: memo.trim() || null,
    };
    if (schedule) update.mutate({ id: schedule.scheduleId, input }, { onSuccess: onClose });
    else create.mutate(input, { onSuccess: onClose });
  };

  const confirmRemove = () => {
    if (!schedule) return;
    Alert.alert('일정을 지울까요?', '지운 일정은 되돌릴 수 없어요', [
      { text: '아니요', style: 'cancel' },
      { text: '지우기', style: 'destructive', onPress: () => remove.mutate(schedule.scheduleId, { onSuccess: onClose }) },
    ]);
  };

  return (
    <View className="mt-4 gap-3">
      <TextField label="제목" required value={title} onChangeText={setTitle} maxLength={SCHEDULE_TITLE_MAX} placeholder="어떤 일정인가요?" />
      {/* 날짜 칸은 위아래로 둔다: iOS 는 칸 바로 아래에 달력을 펼치는데, 반쪽 너비면 달력이 잘린다 */}
      <DateTimeField label="날짜" mode="date" value={day} onChange={setDay} />
      <DateTimeField
        label="끝 날짜"
        labelHint="(선택)"
        mode="date"
        value={endDay}
        onChange={setEndDay}
        onClear={() => setEndDay(null)}
        minimumDate={day}
      />
      <View className="flex-row gap-2">
        <View className="flex-1">
          <DateTimeField label="시작 시각" mode="time" value={start} onChange={setStart} />
        </View>
        <View className="flex-1">
          <DateTimeField label="끝 시각" labelHint="(선택)" mode="time" value={end} onChange={setEnd} onClear={() => setEnd(null)} />
        </View>
      </View>
      {endError ? <Text className="-mt-1 font-noto text-12 text-danger">{endError}</Text> : null}
      <View>
        <Text className="mb-2 font-noto-medium text-14 text-ink">알림</Text>
        <ChipGroup options={REMIND_OPTIONS} value={remind} onChange={setRemind} />
      </View>
      <TextField label="메모" labelHint="(선택)" value={memo} onChangeText={setMemo} maxLength={SCHEDULE_MEMO_MAX} multiline />

      {failed ? <Text className="font-noto text-13 text-danger">잠시 저장하지 못했어요. 조금 뒤에 다시 시도해 주세요</Text> : null}
      <PrimaryButton label="저장하기" onPress={save} disabled={!canSave} loading={saving} />
      {schedule ? <TextButton label="일정 지우기" onPress={confirmRemove} disabled={remove.isPending} /> : null}
      <Text className="text-center font-noto text-12 text-ink-muted">병원 일정은 병원에서 바꿀 수 있어요</Text>
    </View>
  );
}
