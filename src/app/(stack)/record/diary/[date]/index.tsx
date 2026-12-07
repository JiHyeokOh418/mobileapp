import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Diary } from '@/apis/record.api';
import { TextButton } from '@/components/common/Buttons';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import CenterTitleBar from '@/components/layout/CenterTitleBar';
import ScreenContainer from '@/components/layout/ScreenContainer';
import { DIARY_MAX } from '@/constants/mypage';
import { useDiaryMonth, useSaveDiary } from '@/hooks/useRecord';
import { goBack } from '@/lib/navigation';
import { formatDate, toDateKey, toMonthKey } from '@/lib/time';
import { cn } from '@/lib/utils';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// 12 마음 일기 쓰기·수정 (/record/diary/2026-11-22). 그날 일기가 있으면 채워서 수정
export default function DiaryWriteScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const valid = DATE_RE.test(date ?? '');
  const month = useDiaryMonth(valid ? toMonthKey(date) : '');

  let body;
  if (!valid) body = <ErrorView message="날짜를 찾을 수 없어요" />;
  else if (month.isPending) body = <LoadingView />;
  else if (month.isError) body = <ErrorView onRetry={() => month.refetch()} />;
  else {
    const diary = month.data.items.find((d) => d.diaryDate === date) ?? null;
    // 불러온 일기로 입력칸을 채운 뒤 그 값에서 시작한다
    return <DiaryForm key={diary?.diaryId ?? 'new'} date={date} diary={diary} />;
  }

  return (
    <ScreenContainer className="bg-surface">
      <CenterTitleBar title="마음 일기" left={{ icon: 'close', accessibilityLabel: '닫기', onPress: () => goBack('/record/diary') }} />
      {body}
    </ScreenContainer>
  );
}

function DiaryForm({ date, diary }: { date: string; diary: Diary | null }) {
  const insets = useSafeAreaInsets();
  const { create, update, remove } = useSaveDiary();
  const [content, setContent] = useState(diary?.content ?? '');

  const isToday = date === toDateKey(new Date());
  const trimmed = content.trim();
  const dirty = trimmed !== (diary?.content ?? '').trim();
  const busy = create.isPending || update.isPending || remove.isPending;
  const canSave = trimmed.length > 0 && dirty && !busy;

  const close = () => goBack('/record/diary');
  const onError = () => Alert.alert('저장하지 못했어요', '잠시 후 다시 시도해 주세요.');

  const requestClose = () => {
    if (!dirty) return close();
    Alert.alert('쓰던 내용이 있어요', '저장하지 않고 닫을까요?', [
      { text: '계속 쓰기', style: 'cancel' },
      { text: '닫기', style: 'destructive', onPress: close },
    ]);
  };

  const onSave = () => {
    if (!canSave) return;
    if (diary) update.mutate({ id: diary.diaryId, content: trimmed }, { onSuccess: close, onError });
    else create.mutate({ date, content: trimmed }, { onSuccess: close, onError });
  };

  const confirmRemove = () => {
    if (!diary) return;
    Alert.alert('일기를 지울까요?', '지운 일기는 되돌릴 수 없어요.', [
      { text: '취소', style: 'cancel' },
      {
        text: '지우기',
        style: 'destructive',
        onPress: () => remove.mutate(diary.diaryId, { onSuccess: close, onError }),
      },
    ]);
  };

  return (
    <ScreenContainer className="bg-surface">
      <CenterTitleBar title="마음 일기" left={{ icon: 'close', accessibilityLabel: '닫기', onPress: requestClose }} />

      <Text className="mt-[22px] font-noto-medium text-12 text-ink-sub">{formatDate(date)}</Text>
      <Text className="mt-1 font-noto-bold text-20 text-ink" accessibilityRole="header">
        {isToday ? '오늘 마음은 어땠어요?' : '이날 마음은 어땠어요?'}
      </Text>

      <Text className="mt-[26px] font-noto-bold text-11 text-ink-sub">{isToday ? '오늘의 이야기' : '이날의 이야기'}</Text>
      <View className="mt-2.5 h-[199px] justify-between rounded-tile border border-divider bg-surface px-[17px] pb-3.5 pt-[18px] ios:shadow-card android:elevation-card">
        <TextInput
          value={content}
          onChangeText={setContent}
          maxLength={DIARY_MAX}
          multiline
          textAlignVertical="top"
          placeholder="오늘 있었던 일, 떠오른 마음을 자유롭게 적어 보세요"
          accessibilityLabel="오늘의 이야기"
          className="flex-1 font-noto text-15 leading-[21px] text-ink"
        />
        <Text className="self-end font-noto text-13 text-ink-faint">
          {content.length} / {DIARY_MAX}
        </Text>
      </View>

      <Text className="mt-6 font-noto text-12 text-ink-muted">선생님께 보여 줄지는 내 정보 › 공유 설정을 따라요</Text>

      <View className="min-h-8 flex-1" />

      {diary && (
        <View className="mb-2 items-center">
          <TextButton label="일기 지우기" onPress={confirmRemove} disabled={busy} />
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSave }}
        disabled={!canSave}
        onPress={onSave}
        className={cn(
          'h-12 items-center justify-center rounded-card border border-accent-blue bg-primary active:opacity-80',
          !canSave && 'opacity-40',
        )}
        style={{ marginBottom: insets.bottom }}
      >
        <Text className="font-noto-bold text-14 text-on-primary">{diary ? '고치기' : '기록하기'}</Text>
      </Pressable>
    </ScreenContainer>
  );
}
