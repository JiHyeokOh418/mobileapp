import { useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Diary } from '@/apis/record.api';
import { TextButton } from '@/components/common/Buttons';
import Emoji from '@/components/common/Emoji';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import { NOTEBOOK_PAPER } from '@/components/record/NotebookCard';
import RecordDetailHeader from '@/components/record/RecordDetailHeader';
import { PAPER_BORDER, PAPER_FILL, PaperGrain } from '@/components/scene/paper';
import { DIARY_MAX } from '@/constants/mypage';
import { useDiaryMonth, useSaveDiary } from '@/hooks/useRecord';
import { useTodaySceneId } from '@/hooks/useTodaySceneId';
import { goBack } from '@/lib/navigation';
import { toDate, toDateKey, toMonthKey } from '@/lib/time';
import { cn } from '@/lib/utils';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** "12월 10일 수요일" */
function longDate(dateKey: string): string {
  const d = toDate(dateKey);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEKDAYS[d.getDay()]}요일`;
}

/** 줄 공책: 줄 간격 · 줄 수 · 줄 색 (일기 노트 연두) · 왼쪽 여백선 */
const LINE_HEIGHT = 32;
const LINE_COUNT = 9;
const RULE_COLOR = 'rgba(166, 188, 114, 0.35)';
const MARGIN_LINE = 'rgba(224, 86, 107, 0.35)';
const SHEET_SHADOW = '0px 12px 24px rgba(120, 90, 50, 0.12)';
const SAVE_SHADOW = '0px 8px 18px rgba(67, 128, 58, 0.25)';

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
    <DiaryScreenFrame onClose={() => goBack('/record/diary')}>{body}</DiaryScreenFrame>
  );
}

/** 하늘 띠(닫기 · "마음 일기") + 내용. 쓰는 화면이라 노트 표지는 없이 바로 공책이 이어진다 */
function DiaryScreenFrame({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const sceneId = useTodaySceneId();
  return (
    <ScreenContainer>
      <RecordDetailHeader sceneId={sceneId} bookId="diary" title="마음 일기" backIcon="close" onPressBack={onClose} />
      {children}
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

  const paper = NOTEBOOK_PAPER.diary;

  return (
    <DiaryScreenFrame onClose={requestClose}>
      {/* 줄 공책: 하늘 띠 아래쪽에 겹쳐 올라온다 (그림자는 바깥 칸에) */}
      <View className="-mt-[34px] rounded-l-[6px] rounded-r-[20px]" style={{ boxShadow: SHEET_SHADOW }}>
        <View
          className="overflow-hidden rounded-l-[6px] rounded-r-[20px] border pb-3.5 pl-[34px] pr-[18px] pt-[18px]"
          style={{ borderColor: PAPER_BORDER, backgroundImage: PAPER_FILL }}
        >
          <PaperGrain />
          {/* 책등 (일기 노트 연두) · 왼쪽 여백선 */}
          <View
            pointerEvents="none"
            className="absolute bottom-0 left-0 top-0 w-3"
            style={{ backgroundImage: `linear-gradient(90deg, ${paper.spine[1]} 0%, ${paper.spine[0]} 70%, rgba(255, 255, 255, 0.25) 100%)` }}
          />
          <View pointerEvents="none" className="absolute bottom-0 left-[22px] top-0 w-[1.5px]" style={{ backgroundColor: MARGIN_LINE }} />

          <View className="flex-row items-center gap-2">
            <Text className="font-noto-bold text-15 text-ink" accessibilityRole="header">
              {isToday ? '오늘의 이야기' : '이날의 이야기'}
            </Text>
            <Text className="ml-auto font-noto text-12 text-ink-muted">{longDate(date)}</Text>
          </View>

          {/* 줄 위에 글씨가 앉도록 줄 간격과 글자 줄 높이를 같게 */}
          <View className="mt-2.5" style={{ height: LINE_HEIGHT * LINE_COUNT }}>
            <View pointerEvents="none" className="absolute inset-0">
              {Array.from({ length: LINE_COUNT }, (_, i) => (
                <View key={i} style={{ height: LINE_HEIGHT, borderBottomWidth: 1, borderBottomColor: RULE_COLOR }} />
              ))}
            </View>
            <TextInput
              value={content}
              onChangeText={setContent}
              maxLength={DIARY_MAX}
              multiline
              textAlignVertical="top"
              placeholder="오늘 있었던 일, 떠오른 마음을 자유롭게 적어 보세요"
              accessibilityLabel={isToday ? '오늘의 이야기' : '이날의 이야기'}
              className="flex-1 p-0 font-noto-medium text-15 text-ink"
              style={{ lineHeight: LINE_HEIGHT, paddingTop: 4 }}
            />
          </View>
          <Text className="mt-2 self-end font-noto text-13 text-ink-faint">
            {content.length} / {DIARY_MAX}
          </Text>
        </View>
      </View>

      <View className="mt-4 flex-row items-start gap-1.5 px-1">
        <Emoji name="information" size={16} style={{ marginTop: 1 }} />
        <Text className="flex-1 font-noto text-12 leading-[18px] text-ink-sub">‘의료진 제공’에 동의하면 담당 선생님도 볼 수 있어요</Text>
      </View>

      <View className="min-h-6 flex-1" />

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSave }}
        disabled={!canSave}
        onPress={onSave}
        className={cn('h-[52px] items-center justify-center rounded-[18px] bg-primary active:opacity-80', !canSave && 'opacity-40')}
        style={{ boxShadow: canSave ? SAVE_SHADOW : undefined, marginBottom: diary ? undefined : insets.bottom }}
      >
        <Text className="font-noto-bold text-16 text-on-primary">저장하기</Text>
      </Pressable>
      {diary && (
        <View className="mt-1 items-center" style={{ marginBottom: insets.bottom }}>
          <TextButton label="일기 지우기" onPress={confirmRemove} disabled={busy} />
        </View>
      )}
    </DiaryScreenFrame>
  );
}
