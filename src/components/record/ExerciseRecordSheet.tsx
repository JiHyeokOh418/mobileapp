import { useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';

import BottomSheet from '@/components/common/BottomSheet';
import { PrimaryButton, TextButton } from '@/components/common/Buttons';
import Chip from '@/components/common/Chip';
import DateTimeField from '@/components/common/DateTimeField';
import TextField from '@/components/common/TextField';
import {
  EXERCISE_DURATIONS,
  EXERCISE_MEMO_MAX,
  EXERCISE_MINUTES_DIGITS,
  EXERCISE_TYPE_MAX,
  EXERCISE_TYPES,
} from '@/constants/exercise';
import type { ExerciseRecord } from '@/lib/exercise';
import { toDate, toDateKey } from '@/lib/time';
import { colors } from '@/theme';

export type ExerciseInput = Omit<ExerciseRecord, 'id'>;

interface ExerciseRecordSheetProps {
  visible: boolean;
  /** 고칠 기록. null 이면 새 기록 */
  record: ExerciseRecord | null;
  onClose: () => void;
  /** 저장·고치기 (성공하면 부모가 onClose) */
  onSave: (input: ExerciseInput) => void;
  onRemove?: () => void;
  saving?: boolean;
  /** 저장 실패 안내 (있으면 시트를 닫지 않고 보여 준다) */
  errorMessage?: string | null;
}

/** 운동 기록하기 / 고치기 시트 (SleepRecordSheet 와 같은 구조, API 연결은 화면이 맡는다) */
export default function ExerciseRecordSheet({ visible, record, onClose, ...rest }: ExerciseRecordSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title={record ? '운동 기록 고치기' : '운동 기록하기'}>
      <Form record={record} {...rest} />
    </BottomSheet>
  );
}

function Form({ record, onSave, onRemove, saving, errorMessage }: Omit<ExerciseRecordSheetProps, 'visible' | 'onClose'>) {
  const [day, setDay] = useState(() => (record ? toDate(record.recordDate) : new Date()));
  const [type, setType] = useState(record?.exerciseType ?? '');
  const [minutes, setMinutes] = useState(record?.durationMinutes != null ? String(record.durationMinutes) : '');
  const [memo, setMemo] = useState(record?.memo ?? '');

  const trimmed = type.trim();
  const save = () =>
    onSave({
      recordDate: toDateKey(day),
      exerciseType: trimmed,
      durationMinutes: minutes ? Number(minutes) : null,
      memo: memo.trim() || null,
    });

  const confirmRemove = () =>
    Alert.alert('기록을 지울까요?', '지운 기록은 되돌릴 수 없어요', [
      { text: '아니요', style: 'cancel' },
      { text: '지우기', style: 'destructive', onPress: onRemove },
    ]);

  return (
    <View className={record ? 'mt-4 gap-4' : 'mt-4 gap-5'}>
      {/* [가정] 미래 날짜는 고를 수 없다 */}
      <DateTimeField label="날짜" mode="date" value={day} onChange={setDay} maximumDate={new Date()} />

      <View className="gap-2">
        <TextField
          label="운동 종류"
          required
          value={type}
          onChangeText={setType}
          maxLength={EXERCISE_TYPE_MAX}
          placeholder={`어떤 운동을 했나요? (${EXERCISE_TYPE_MAX}자까지)`}
        />
        <View className="flex-row flex-wrap gap-1.5" accessibilityRole="radiogroup">
          {EXERCISE_TYPES.map((t) => (
            <Chip key={t} label={t} selected={trimmed === t} onPress={() => setType(t)} />
          ))}
        </View>
      </View>

      <View className="gap-2">
        <Text className="font-noto-medium text-14 text-ink">
          운동 시간 <Text className="font-noto text-12 text-ink-muted">(선택)</Text>
        </Text>
        <View className="flex-row flex-wrap gap-1.5" accessibilityRole="radiogroup">
          {EXERCISE_DURATIONS.map((d) => {
            const selected = minutes === String(d.minutes);
            return (
              <Chip key={d.minutes} label={d.label} selected={selected} onPress={() => setMinutes(selected ? '' : String(d.minutes))} />
            );
          })}
        </View>
        <View className="h-[48px] justify-center rounded-card border border-divider bg-surface pl-4 pr-11">
          <TextInput
            value={minutes}
            onChangeText={(t) => setMinutes(t.replace(/\D/g, ''))}
            maxLength={EXERCISE_MINUTES_DIGITS}
            keyboardType="number-pad"
            placeholder="직접 입력"
            placeholderTextColor={colors['ink-faint']}
            accessibilityLabel="운동 시간, 분"
            className="p-0 font-noto text-ink"
            style={{ fontSize: 15 }}
          />
          <Text className="absolute right-3.5 font-noto text-15 text-ink-sub">분</Text>
        </View>
      </View>

      <TextField
        label="메모"
        labelHint="(선택)"
        value={memo}
        onChangeText={setMemo}
        maxLength={EXERCISE_MEMO_MAX}
        placeholder="기억하고 싶은 게 있다면 적어 주세요"
        multiline
      />

      {errorMessage ? <Text className="font-noto text-13 text-danger">{errorMessage}</Text> : null}
      <PrimaryButton label={record ? '고치기' : '저장하기'} onPress={save} disabled={!trimmed} loading={saving} />
      {record && onRemove ? <TextButton label="기록 지우기" onPress={confirmRemove} className="-mt-3" /> : null}
    </View>
  );
}
