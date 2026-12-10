import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DEFAULT_CHARACTER_LAYERS } from '@/components/character/characterProfile';
import { PrimaryButton } from '@/components/common/Buttons';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import EmotionTag from '@/components/mypage/EmotionTag';
import MoodRecordSheet, { type MoodDraft } from '@/components/mypage/MoodRecordSheet';
import Toggle from '@/components/mypage/Toggle';
import WeatherMoodCard from '@/components/mypage/WeatherMoodCard';
import { MYPAGE_IMAGES, scoreToWeather, weatherToScore } from '@/constants/mypage';
import { useCharacter } from '@/hooks/useCharacter';
import { useMoodDay, useSaveMood } from '@/hooks/useRecord';
import { goBack } from '@/lib/navigation';
import { formatDate, formatMeridiemTime, toDateKey } from '@/lib/time';
import { colors } from '@/theme';

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="mt-4 rounded-card-lg border border-line bg-surface px-4 pb-4 pt-[18px]">
      <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

// 08 마음 기록 상세 (/record/emotion/2026-11-20): 보기·고치기·지우기·선생님께 보여 주기
export default function EmotionDetail() {
  const insets = useSafeAreaInsets();
  const { date } = useLocalSearchParams<{ date: string }>();
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date ?? '');
  const detail = useMoodDay(valid ? date : '');
  const { save, remove } = useSaveMood();
  const [sheetOpen, setSheetOpen] = useState(false);
  // 상세 카드의 마음이는 지금 내 캐릭터 모습(단계·꽃) 그대로, 표정만 그날 날씨에 맞춘다
  const character = useCharacter().data ?? DEFAULT_CHARACTER_LAYERS;

  const close = () => goBack('/record/calendar');
  const title = valid ? formatDate(date) : '마음 기록';
  const record = detail.data?.record ?? null;
  const onError = () => Alert.alert('저장하지 못했어요', '잠시 후 다시 시도해 주세요.');

  const onSubmit = ({ weather, emotion, note }: MoodDraft) =>
    save.mutate(
      {
        id: record?.emotionId,
        input: { moodScore: weatherToScore(weather), moodTag: emotion, memo: note || null },
        recordDate: date,
      },
      { onSuccess: () => setSheetOpen(false), onError },
    );

  const confirmRemove = () => {
    if (!record) return;
    Alert.alert('이날 기록을 지울까요?', '지운 기록은 되돌릴 수 없어요.', [
      { text: '취소', style: 'cancel' },
      { text: '지우기', style: 'destructive', onPress: () => remove.mutate(record.emotionId, { onSuccess: close, onError }) },
    ]);
  };

  const sheet = (
    <MoodRecordSheet
      visible={sheetOpen}
      title={record ? '마음 기록 고치기' : '마음 기록'}
      dateLabel={title}
      initial={
        record
          ? { weather: scoreToWeather(record.moodScore).id, emotion: record.moodTag, note: record.memo ?? '' }
          : {}
      }
      submitting={save.isPending}
      onClose={() => setSheetOpen(false)}
      onSubmit={onSubmit}
    />
  );

  if (!valid || detail.isPending || detail.isError || !record) {
    let body: ReactNode;
    if (!valid) body = <ErrorView message="날짜를 찾을 수 없어요" />;
    else if (detail.isPending) body = <LoadingView />;
    else if (detail.isError) body = <ErrorView onRetry={() => detail.refetch()} />;
    else
      body = (
        <View className="mt-4 items-center rounded-card-lg bg-surface px-4 py-12">
          <Text className="font-noto text-15 text-ink-sub">이날 남긴 마음 기록이 없어요</Text>
          {date <= toDateKey(new Date()) && (
            <PrimaryButton label="마음 기록하기" onPress={() => setSheetOpen(true)} className="mt-5 self-stretch" />
          )}
        </View>
      );
    return (
      <View className="flex-1">
        <ScreenContainer>
          <TitleBar title={title} onPressBack={close} />
          {body}
        </ScreenContainer>
        {sheet}
      </View>
    );
  }

  const weather = scoreToWeather(record.moodScore);
  const isGloomy = weather.id === 'cloudy' || weather.id === 'rain';
  const cares = detail.data?.doneMissions ?? [];

  return (
    <View className="flex-1">
      <ScreenContainer>
        <TitleBar title={title} onPressBack={close} />

        <WeatherMoodCard
          weather={weather}
          character={{ level: character.level, expressionId: weather.expressionId, flowerId: character.flowerId }}
          className="mt-4"
        >
          <Text className="mt-2 font-noto-bold text-20 text-ink">{weather.label}</Text>
          {record.moodTag && (
            <View className="mt-2">
              <EmotionTag label={record.moodTag} />
            </View>
          )}
          <View className="mt-2 flex-row items-center gap-0.5">
            <Ionicons name="checkmark" size={14} color={colors['ink-sub']} />
            <Text className="font-noto text-12 text-ink-sub">{formatMeridiemTime(record.updatedAt ?? record.createdAt)}</Text>
          </View>
        </WeatherMoodCard>

        {record.memo ? (
          <Card title="남긴 말">
            <Text className="mt-2 font-noto text-14 leading-[21px] text-ink-sub" lineBreakStrategyIOS="hangul-word">
              {record.memo}
            </Text>
          </Card>
        ) : null}

        {cares.length > 0 && (
          <Card title="이날 한 돌봄">
            <View className="mt-3 flex-row flex-wrap gap-2">
              {cares.map((c) => (
                <EmotionTag key={c} label={c} />
              ))}
            </View>
          </Card>
        )}

        {isGloomy && (
          <View className="mt-4 h-[117px] flex-row items-center gap-[15px] rounded-card-lg border border-line-blue bg-soft-blue pl-[26px] pr-4">
            <Image source={MYPAGE_IMAGES.mascotBlanket} style={{ width: 43, height: 50 }} accessibilityIgnoresInvertColors />
            <View className="flex-1 gap-1">
              <Text className="font-noto-medium text-15 text-ink">흐린 날엔 쉬어 가도 괜찮아요</Text>
              <Text className="font-noto text-12 text-ink-sub">이야기하고 싶으면 언제든 불러 주세요</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/counsel')}
                className="mt-[5px] h-[30px] flex-row items-center gap-[5px] self-start rounded-full border-[1.5px] border-primary bg-surface px-[13px] active:opacity-70"
              >
                <Ionicons name="chatbubble-outline" size={14} color={colors.primary} />
                <Text className="font-noto-bold text-13 text-primary">마음이와 이야기하기</Text>
              </Pressable>
            </View>
          </View>
        )}

        <View className="mt-4 h-[73px] flex-row items-center gap-3 rounded-card-lg border border-line bg-surface px-4">
          <View className="flex-1 gap-[3px]">
            <Text className="font-noto-medium text-16 text-ink">선생님께 보여 주기</Text>
            <Text className="font-noto text-12 text-ink-sub">켜 두면 다음 진료 요약에 들어가요</Text>
          </View>
          <Toggle
            value={record.isShared}
            onValueChange={(isShared) => save.mutate({ id: record.emotionId, input: { isShared } }, { onError })}
            accessibilityLabel="선생님께 보여 주기"
          />
        </View>

        <View className="mt-4 flex-row gap-4" style={{ marginBottom: insets.bottom + 16 }}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSheetOpen(true)}
            className="h-12 flex-1 items-center justify-center rounded-card border-[1.5px] border-primary bg-surface active:opacity-70"
          >
            <Text className="font-noto-medium text-16 text-primary">수정하기</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={remove.isPending}
            onPress={confirmRemove}
            className="h-12 flex-1 items-center justify-center rounded-card border border-divider bg-surface active:opacity-70"
          >
            <Text className="font-noto-medium text-16 text-ink-sub">지우기</Text>
          </Pressable>
        </View>
      </ScreenContainer>
      {sheet}
    </View>
  );
}
