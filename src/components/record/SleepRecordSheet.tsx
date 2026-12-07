import { useMemo, useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { ApiError } from '@/apis/client';
import type { SleepRecord } from '@/apis/sleep.api';
import BottomSheet from '@/components/common/BottomSheet';
import { PrimaryButton, TextButton } from '@/components/common/Buttons';
import DateTimeField from '@/components/common/DateTimeField';
import { useSaveSleep } from '@/hooks/useSleep';
import { defaultWakeDay, minutesBetween, resolveSleep } from '@/lib/sleep';
import { formatDuration, toDate, toDateKey } from '@/lib/time';
import { cn } from '@/lib/utils';

interface SleepRecordSheetProps {
  visible: boolean;
  /** 고칠 기록. null 이면 새로 기록 */
  record: SleepRecord | null;
  onClose: () => void;
}

const clock = (h: number, m: number) => new Date(2000, 0, 1, h, m);

function errorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 409) return '이 날은 이미 수면 기록이 있어요. 지난 기록에서 고쳐 주세요';
  if (error instanceof ApiError && error.status === 400) return '아직 오지 않은 시각이거나 24시간이 넘었어요. 다시 확인해 주세요';
  return '잠시 저장하지 못했어요. 조금 뒤에 다시 시도해 주세요';
}

/** S3 수면 기록하기 / 고치기 시트 */
export default function SleepRecordSheet({ visible, record, onClose }: SleepRecordSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title={record ? '수면 기록 고치기' : '수면 기록하기'}>
      <SheetForm record={record} onClose={onClose} />
    </BottomSheet>
  );
}

function SheetForm({ record, onClose }: Omit<SleepRecordSheetProps, 'visible'>) {
  const [wakeTime, setWakeTime] = useState(() => (record ? new Date(record.wakeAt) : clock(7, 0)));
  // 오전 7시 전에 열면 오늘 7시는 미래라 서버가 400 을 준다 → 기본 일어난 날을 어제로
  const [wakeDay, setWakeDay] = useState(() => (record ? toDate(record.recordDate) : defaultWakeDay(wakeTime)));
  const [sleepTime, setSleepTime] = useState(() => (record ? new Date(record.sleepAt) : clock(23, 0)));
  const { create, update, remove } = useSaveSleep();

  const resolved = useMemo(() => resolveSleep(wakeDay, sleepTime, wakeTime), [wakeDay, sleepTime, wakeTime]);
  const saving = create.isPending || update.isPending;
  const serverError = create.error ?? update.error ?? remove.error;

  const save = () => {
    if (!resolved) return;
    const input = { recordDate: toDateKey(wakeDay), sleepAt: resolved.sleepAt.toISOString(), wakeAt: resolved.wakeAt.toISOString() };
    const done = { onSuccess: onClose };
    if (record) update.mutate({ id: record.sleepId, input }, done);
    else create.mutate(input, done);
  };

  const confirmRemove = () => {
    if (!record) return;
    Alert.alert('기록을 지울까요?', '지운 기록은 되돌릴 수 없어요', [
      { text: '아니요', style: 'cancel' },
      { text: '지우기', style: 'destructive', onPress: () => remove.mutate(record.sleepId, { onSuccess: onClose }) },
    ]);
  };

  return (
    <View className="mt-4 gap-4">
      <DateTimeField label="일어난 날" mode="date" value={wakeDay} onChange={setWakeDay} maximumDate={new Date()} />
      <DateTimeField label="잠든 시각" mode="time" value={sleepTime} onChange={setSleepTime} />
      <DateTimeField
        label="일어난 시각"
        mode="time"
        value={wakeTime}
        onChange={setWakeTime}
        error={resolved ? null : '일어난 시각이 잠든 시각보다 빨라요. 다시 확인해 주세요'}
      />

      <View className="h-14 flex-row items-center justify-between rounded-card bg-selected px-4">
        <Text className="font-noto-medium text-14 text-ink">총 수면 시간</Text>
        <Text className={cn('font-noto-bold text-17', resolved ? 'text-primary' : 'text-ink-faint')}>
          {resolved ? formatDuration(minutesBetween(resolved.sleepAt, resolved.wakeAt)) : '—'}
        </Text>
      </View>

      {serverError ? <Text className="font-noto text-13 text-danger">{errorMessage(serverError)}</Text> : null}

      <PrimaryButton label={record ? '고치기' : '저장하기'} onPress={save} disabled={!resolved} loading={saving} />
      {record ? <TextButton label="기록 지우기" onPress={confirmRemove} disabled={remove.isPending} /> : null}
    </View>
  );
}
