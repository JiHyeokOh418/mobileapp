import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import CenterTitleBar from '@/components/layout/CenterTitleBar';
import ScreenContainer from '@/components/layout/ScreenContainer';
import { cn } from '@/lib/utils';
import { DIARY_MAX, findDiary } from '@/mocks/diary';
import { formatDateLabel } from '@/mocks/mood';

// 12 마음 일기 쓰기·수정 (/record/diary/2026-11-22). 그날 일기가 있으면 채워서 수정
export default function DiaryWrite() {
  const insets = useSafeAreaInsets();
  const { date } = useLocalSearchParams<{ date: string }>();
  const [content, setContent] = useState(() => findDiary(date)?.content ?? '');

  const dateLabel = /^\d{4}-\d{2}-\d{2}$/.test(date) ? formatDateLabel(date) : '';
  const canSave = content.trim().length > 0;

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/record/diary');
  };

  const onSave = () => {
    // TODO: 일기 저장 API 연결
    close();
  };

  return (
    <ScreenContainer className="bg-surface">
      {/* TODO: 쓰던 내용이 있을 때 닫기 확인 */}
      <CenterTitleBar title="마음 일기" left={{ icon: 'close', accessibilityLabel: '닫기', onPress: close }} />

      <Text className="mt-[22px] font-noto-medium text-12 text-ink-sub">{dateLabel}</Text>
      <Text className="mt-1 font-noto-bold text-20 text-ink" accessibilityRole="header">
        오늘 마음은 어땠어요?
      </Text>

      <Text className="mt-[26px] font-noto-bold text-11 text-ink-sub">오늘의 이야기</Text>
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
        <Text className="font-noto-bold text-14 text-on-primary">기록하기</Text>
      </Pressable>
    </ScreenContainer>
  );
}
