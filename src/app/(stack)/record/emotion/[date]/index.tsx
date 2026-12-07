import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import EmotionTag from '@/components/mypage/EmotionTag';
import Toggle from '@/components/mypage/Toggle';
import { formatDateLabel, moodRecordDetails } from '@/mocks/mood';
import { MYPAGE_IMAGES, weathers } from '@/constants/mypage';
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

// 08 기분 기록 상세 (/record/emotion/2026-11-20)
export default function EmotionDetail() {
  const insets = useSafeAreaInsets();
  const { date } = useLocalSearchParams<{ date: string }>();
  const record = moodRecordDetails[date];
  const [share, setShare] = useState(record?.shareWithDoctor ?? false);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/record/calendar');
  };

  const title = /^\d{4}-\d{2}-\d{2}$/.test(date) ? formatDateLabel(date) : '기분 기록';

  if (!record) {
    return (
      <ScreenContainer>
        <TitleBar title={title} onPressBack={goBack} />
        <View className="mt-4 items-center rounded-card-lg bg-surface py-12">
          <Text className="font-noto text-15 text-ink-sub">이날 남긴 마음 기록이 없어요</Text>
        </View>
      </ScreenContainer>
    );
  }

  const weather = weathers.find((w) => w.id === record.weather)!;
  const isGloomy = record.weather === 'cloudy' || record.weather === 'rain';

  return (
    <ScreenContainer>
      <TitleBar title={title} onPressBack={goBack} />

      <View className="mt-4 h-[252px] items-center justify-center rounded-card-lg bg-surface">
        <Image
          // 흐린 날 전용 큰 캐릭터만 있어서, 나머지 날씨는 날씨 얼굴 이미지를 쓴다
          source={record.weather === 'cloudy' ? MYPAGE_IMAGES.mascotCloudy : weather.image}
          resizeMode="contain"
          style={{ width: 82, height: 92 }}
          accessibilityLabel={`${weather.label} 날의 마음이`}
        />
        <Text className="mt-3.5 font-noto-bold text-20 text-ink">{weather.label}</Text>
        {record.emotion && (
          <View className="mt-2">
            <EmotionTag label={record.emotion} />
          </View>
        )}
        {record.time !== '' && (
          <View className="mt-2 flex-row items-center gap-0.5">
            <Ionicons name="checkmark" size={14} color={colors['ink-sub']} />
            <Text className="font-noto text-12 text-ink-sub">{record.time}</Text>
          </View>
        )}
      </View>

      {record.note !== '' && (
        <Card title="남긴 말">
          <Text className="mt-2 font-noto text-14 leading-[21px] text-ink-sub" lineBreakStrategyIOS="hangul-word">
            {record.note}
          </Text>
        </Card>
      )}

      {record.cares.length > 0 && (
        <Card title="이날 한 돌봄">
          <View className="mt-3 flex-row flex-wrap gap-2">
            {record.cares.map((c) => (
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
              onPress={() => router.push('/counsel/today')}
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
        {/* TODO: 공유 설정 저장 API */}
        <Toggle value={share} onValueChange={setShare} accessibilityLabel="선생님께 보여 주기" />
      </View>

      {/* TODO: 수정(기록 시트 열기) / 지우기(확인 후 삭제) */}
      <View className="mt-4 flex-row gap-4" style={{ marginBottom: insets.bottom + 16 }}>
        <Pressable
          accessibilityRole="button"
          className="h-12 flex-1 items-center justify-center rounded-card border-[1.5px] border-primary bg-surface active:opacity-70"
        >
          <Text className="font-noto-medium text-16 text-primary">수정하기</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          className="h-12 flex-1 items-center justify-center rounded-card border border-divider bg-surface active:opacity-70"
        >
          <Text className="font-noto-medium text-16 text-ink-sub">지우기</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
