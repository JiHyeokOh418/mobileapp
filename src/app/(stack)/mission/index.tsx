import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import CareRow from '@/components/mypage/CareRow';
import EmotionTag from '@/components/mypage/EmotionTag';
import MoodRecordSheet from '@/components/mypage/MoodRecordSheet';
import WeatherPicker from '@/components/mypage/WeatherPicker';
import {
  careDateKey,
  careDateLabel,
  careDateShortLabel,
  doneCares,
  restDayCares,
  suggestedCares,
  todayPoints,
  upcomingAppointment,
  type CareItem,
} from '@/mocks/care';
import { todayMoodRecord, type MoodRecord } from '@/mocks/mood';
import { MYPAGE_IMAGES, type WeatherId } from '@/constants/mypage';
import { colors } from '@/theme';

function Section({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <View className="mt-7">
      <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
        {title}
      </Text>
      {desc && <Text className="mt-[3px] font-noto text-12 text-ink-sub">{desc}</Text>}
      <View className="mt-3.5 gap-[17px]">{children}</View>
    </View>
  );
}

/** 지금 시각 → '오후 9:10' */
function nowLabel() {
  const d = new Date();
  const h = d.getHours();
  return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// 05 오늘의 작은 돌봄 / 06 쉬는 날(오늘 기록 없음) / 07 기록 시트
export default function Mission() {
  const insets = useSafeAreaInsets();
  const [record, setRecord] = useState<MoodRecord | null>(todayMoodRecord);
  const [sheetInitial, setSheetInitial] = useState<Partial<MoodRecord> | null>(null);
  const isRestDay = record === null;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  const openSheet = (weather: WeatherId) => setSheetInitial({ ...record, weather });

  const onSubmit = (value: Omit<MoodRecord, 'time'>) => {
    setRecord({ ...value, time: nowLabel() });
    setSheetInitial(null);
  };

  // 탭 밖 화면으로 바로 연결해야 뒤로가기가 이 화면으로 돌아온다 (탭 안 화면으로 가면 이 화면이 닫힘)
  // TODO: 건강 챙기기·햇살 등 나머지 돌봄 시작 화면
  const onPressCare = (item: CareItem) => {
    if (item.id === 'diary') router.push({ pathname: '/record/diary/[date]', params: { date: careDateKey } });
    else if (item.id === 'talk') router.push('/counsel/today');
  };

  const done: CareItem[] = record
    ? [{ id: 'mood', title: '마음 기록하기', desc: `+30P · ${record.time}`, icon: 'emoticon-happy-outline' }, ...doneCares]
    : [];

  return (
    <View className="flex-1">
      <ScreenContainer contentClassName="pb-0">
        <TitleBar title="오늘의 작은 돌봄" onPressBack={goBack} />

        {/* 상단 요약 카드 */}
        <View className="mt-4 h-[124px] flex-row items-center gap-[30px] rounded-card-lg border border-line bg-surface pl-[26px] pr-5">
          <Image
            source={isRestDay ? MYPAGE_IMAGES.mascotRest : MYPAGE_IMAGES.mascotFlower}
            resizeMode="contain"
            style={isRestDay ? { width: 50, height: 58 } : { width: 52, height: 64 }}
            accessibilityLabel={isRestDay ? '쉬고 있는 마음이' : '마음이 캐릭터'}
          />
          <View className="flex-1 gap-1">
            <Text className="font-noto text-12 text-ink-sub">{careDateLabel}</Text>
            {isRestDay ? (
              <>
                <Text className="font-noto-bold text-17 text-ink">다시 와줘서 반가워요</Text>
                <Text className="font-noto text-15 text-ink-sub">
                  오늘은 쉬어가는 날이에요.{'\n'}그것도 괜찮아요{' '}
                  <Ionicons name="moon" size={14} color={colors.moon} />
                </Text>
              </>
            ) : (
              <>
                <Text className="font-noto-bold text-17 leading-6 text-ink">
                  오늘 산책하고{'\n'}마음도 기록했어요{' '}
                  <MaterialCommunityIcons name="leaf" size={16} color={colors.sprout} />
                </Text>
                {/* TODO: 포인트 내역 화면 */}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`오늘 모은 포인트 ${todayPoints}점`}
                  onPress={() => router.push('/points')}
                  className="flex-row items-center gap-[3px]"
                >
                  <Text className="font-noto text-12 text-ink-sub">
                    오늘 모은 포인트 <Text className="font-noto-bold text-primary">+{todayPoints}P</Text>
                  </Text>
                  <Ionicons name="chevron-forward" size={14} color={colors['ink-sub']} />
                </Pressable>
              </>
            )}
          </View>
        </View>

        {/* 오늘 마음 날씨 */}
        <View className="mt-4 rounded-card-lg border border-line bg-surface px-4 pb-4 pt-[18px]">
          {isRestDay ? (
            <>
              <Text className="font-noto-bold text-17 text-ink">오늘 마음 날씨는 어때요?</Text>
              <Text className="mt-1 font-noto text-12 text-ink-sub">얼굴만 눌러도 오늘 기록이 돼요 · +30P</Text>
            </>
          ) : (
            <View className="flex-row items-center justify-between">
              <Text className="font-noto-bold text-16 text-ink">오늘 마음 날씨</Text>
              <Text className="font-noto text-12 text-ink-sub">{record.time}에 남겼어요</Text>
            </View>
          )}
          <View className={isRestDay ? 'mt-4' : 'mt-3.5'}>
            <WeatherPicker value={record?.weather ?? null} onChange={openSheet} />
          </View>
          {record && (record.emotion || record.note) && (
            <View className="mt-3 flex-row items-center gap-2">
              {record.emotion && <EmotionTag label={record.emotion} />}
              <Text className="flex-1 font-noto text-12 text-ink-sub" numberOfLines={1}>
                {record.note}
              </Text>
            </View>
          )}
        </View>

        <Section title="해 볼 만한 것" desc={isRestDay ? '오늘은 하나만 해도 충분해요' : '하고 싶은 것만 골라도 충분해요'}>
          {(isRestDay ? restDayCares : suggestedCares).map((item) => (
            <CareRow key={item.id} item={item} variant="todo" onPress={() => onPressCare(item)} />
          ))}
        </Section>

        {done.length > 0 && (
          <Section title="오늘 한 일">
            {done.map((item) => (
              <CareRow key={item.id} item={item} variant="done" />
            ))}
          </Section>
        )}

        <Section title="다가오는 약속">
          {/* TODO: 일정 상세 */}
          <CareRow item={upcomingAppointment} variant="link" onPress={() => router.push('/schedule')} />
        </Section>

        {/* TODO: 나만의 돌봄 추가 화면 */}
        <Pressable
          accessibilityRole="button"
          className="mt-[26px] flex-row items-center justify-center gap-1.5 active:opacity-70"
          // 하단이 잘리지 않게 홈 인디케이터만큼 여백 확보
          style={{ marginBottom: insets.bottom + 40 }}
        >
          <Ionicons name="add" size={20} color={colors.primary} />
          <Text className="font-noto-medium text-15 text-primary">나만의 돌봄 추가하기</Text>
        </Pressable>
      </ScreenContainer>

      <MoodRecordSheet
        visible={sheetInitial !== null}
        dateLabel={careDateShortLabel}
        initial={sheetInitial}
        onClose={() => setSheetInitial(null)}
        onSubmit={onSubmit}
      />
    </View>
  );
}
