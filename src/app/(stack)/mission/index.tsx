import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MISSION_ID, type CareTaskItem } from '@/apis/careTask.api';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import CareRow, { type CareItem } from '@/components/mypage/CareRow';
import EmotionTag from '@/components/mypage/EmotionTag';
import MoodRecordSheet, { type MoodDraft } from '@/components/mypage/MoodRecordSheet';
import WeatherPicker from '@/components/mypage/WeatherPicker';
import { MYPAGE_IMAGES, scoreToWeather, weatherToScore, type WeatherId } from '@/constants/mypage';
import { useTodayCareTasks } from '@/hooks/useCareTask';
import { useSaveMood, useTodayMood } from '@/hooks/useRecord';
import { useUpcomingHospitalVisit } from '@/hooks/useSchedule';
import { goBack } from '@/lib/navigation';
import { formatDate, formatDateTime, formatMeridiemTime, toDate, toDateKey } from '@/lib/time';
import { colors } from '@/theme';

const MISSION_ICON: Record<number, CareItem['icon']> = {
  [MISSION_ID.login]: 'door-open',
  [MISSION_ID.chat]: 'chat-outline',
  [MISSION_ID.emotion]: 'emoticon-happy-outline',
  [MISSION_ID.diary]: 'pencil-outline',
  [MISSION_ID.play]: 'heart-outline',
};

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

const toCareItem = (m: CareTaskItem): CareItem => ({
  id: String(m.missionId),
  title: m.name,
  desc: m.isCompleted && m.completedAt
    ? `+${m.rewardPoint}P · ${formatMeridiemTime(m.completedAt)}`
    : `+${m.rewardPoint}P${m.description ? ` · ${m.description}` : ''}`,
  icon: MISSION_ICON[m.missionId] ?? 'star-outline',
});

/** 오늘까지 남은 날 "6일 남았어요" / "오늘이에요" */
function daysLeftLabel(iso: string) {
  const days = Math.round((toDate(toDateKey(iso)).getTime() - toDate(toDateKey(new Date())).getTime()) / 86_400_000);
  return days <= 0 ? '오늘이에요' : `${days}일 남았어요`;
}

// 05 오늘의 작은 돌봄 / 06 쉬는 날(오늘 기록 없음) / 07 기록 시트
export default function Mission() {
  const insets = useSafeAreaInsets();
  const careTasks = useTodayCareTasks();
  const todayMood = useTodayMood();
  const { visit } = useUpcomingHospitalVisit();
  const { save } = useSaveMood();
  const [sheetInitial, setSheetInitial] = useState<Partial<MoodDraft> | null>(null);

  const today = toDateKey(new Date());
  const record = todayMood.data ?? null;
  const isRestDay = record === null;
  const missions = careTasks.data?.missions ?? [];
  const emotionMission = missions.find((m) => m.missionId === MISSION_ID.emotion);

  const openSheet = (weather: WeatherId) =>
    setSheetInitial({
      weather,
      emotion: record?.moodTag ?? null,
      note: record?.memo ?? '',
    });

  const onSubmit = ({ weather, emotion, note }: MoodDraft) => {
    save.mutate(
      { id: record?.emotionId, input: { moodScore: weatherToScore(weather), moodTag: emotion, memo: note || null } },
      {
        onSuccess: () => setSheetInitial(null),
        onError: () => Alert.alert('기록하지 못했어요', '잠시 후 다시 시도해 주세요.'),
      },
    );
  };

  // "해볼까요"는 그 기능 화면으로 이동만 한다 (완료는 서버가 자동 처리)
  // 탭 밖 화면으로 바로 연결해야 뒤로가기가 이 화면으로 돌아온다
  const onPressCare = (missionId: number) => {
    if (missionId === MISSION_ID.emotion) openSheet(record ? scoreToWeather(record.moodScore).id : 'partly');
    else if (missionId === MISSION_ID.diary) router.push({ pathname: '/record/diary/[date]', params: { date: today } });
    else if (missionId === MISSION_ID.chat) router.push('/counsel');
    else if (missionId === MISSION_ID.play) router.push('/my');
  };

  let body: ReactNode;
  if (careTasks.isPending || todayMood.isPending) body = <LoadingView />;
  else if (careTasks.isError || todayMood.isError)
    body = (
      <ErrorView
        onRetry={() => {
          void careTasks.refetch();
          void todayMood.refetch();
        }}
      />
    );
  else {
    const todo = missions.filter((m) => !m.isCompleted);
    const done = missions.filter((m) => m.isCompleted);
    const earnedToday = careTasks.data?.earnedToday ?? 0;
    body = (
      <>
        {/* 상단 요약 카드 */}
        <View className="mt-4 h-[124px] flex-row items-center gap-[30px] rounded-card-lg border border-line bg-surface pl-[26px] pr-5">
          <Image
            source={isRestDay ? MYPAGE_IMAGES.mascotRest : MYPAGE_IMAGES.mascotFlower}
            resizeMode="contain"
            style={isRestDay ? { width: 50, height: 58 } : { width: 52, height: 64 }}
            accessibilityLabel={isRestDay ? '쉬고 있는 마음이' : '마음이 캐릭터'}
          />
          <View className="flex-1 gap-1">
            <Text className="font-noto text-12 text-ink-sub">{formatDate(today)}</Text>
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
                  오늘 마음을{'\n'}기록했어요{' '}
                  <MaterialCommunityIcons name="leaf" size={16} color={colors.sprout} />
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`오늘 모은 포인트 ${earnedToday}점`}
                  onPress={() => router.push('/points')}
                  className="flex-row items-center gap-[3px]"
                >
                  <Text className="font-noto text-12 text-ink-sub">
                    오늘 모은 포인트 <Text className="font-noto-bold text-primary">+{earnedToday}P</Text>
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
              <Text className="mt-1 font-noto text-12 text-ink-sub">
                얼굴만 눌러도 오늘 기록이 돼요{emotionMission ? ` · +${emotionMission.rewardPoint}P` : ''}
              </Text>
            </>
          ) : (
            <View className="flex-row items-center justify-between">
              <Text className="font-noto-bold text-16 text-ink">오늘 마음 날씨</Text>
              <Text className="font-noto text-12 text-ink-sub">
                {formatMeridiemTime(record.updatedAt ?? record.createdAt)}에 남겼어요
              </Text>
            </View>
          )}
          <View className={isRestDay ? 'mt-4' : 'mt-3.5'}>
            <WeatherPicker value={record ? scoreToWeather(record.moodScore).id : null} onChange={openSheet} />
          </View>
          {record && (record.moodTag || record.memo) && (
            <View className="mt-3 flex-row items-center gap-2">
              {record.moodTag && <EmotionTag label={record.moodTag} />}
              <Text className="flex-1 font-noto text-12 text-ink-sub" numberOfLines={1}>
                {record.memo}
              </Text>
            </View>
          )}
        </View>

        {todo.length > 0 && (
          <Section title="해 볼 만한 것" desc={isRestDay ? '오늘은 하나만 해도 충분해요' : '하고 싶은 것만 골라도 충분해요'}>
            {todo.map((m) => (
              <CareRow key={m.missionId} item={toCareItem(m)} variant="todo" onPress={() => onPressCare(m.missionId)} />
            ))}
          </Section>
        )}

        {done.length > 0 && (
          <Section title="오늘 한 일">
            {done.map((m) => (
              <CareRow key={m.missionId} item={toCareItem(m)} variant="done" />
            ))}
          </Section>
        )}

        {/* 다가오는 병원 일정이 없으면 섹션을 숨긴다. 일정 화면(화면-20)이 아직 없어 캘린더의 그날로 간다 */}
        {visit && (
          <Section title="다가오는 약속">
            <CareRow
              item={{
                id: `visit-${visit.scheduleId}`,
                title: visit.title,
                desc: `${formatDateTime(visit.startAt)} · ${daysLeftLabel(visit.startAt)}`,
                icon: 'calendar-check-outline',
              }}
              variant="link"
              onPress={() => router.push({ pathname: '/record/calendar', params: { date: toDateKey(visit.startAt) } })}
            />
          </Section>
        )}
        {/* "나만의 돌봄 추가하기"는 백엔드 API 가 없어 숨김 */}
        <View style={{ height: insets.bottom + 40 }} />
      </>
    );
  }

  return (
    <View className="flex-1">
      <ScreenContainer contentClassName="pb-0">
        <TitleBar title="오늘의 작은 돌봄" onPressBack={() => goBack()} />
        {body}
      </ScreenContainer>

      <MoodRecordSheet
        visible={sheetInitial !== null}
        dateLabel={formatDate(today)}
        initial={sheetInitial}
        rewardPoint={emotionMission && !emotionMission.isCompleted ? emotionMission.rewardPoint : null}
        submitting={save.isPending}
        onClose={() => setSheetInitial(null)}
        onSubmit={onSubmit}
      />
    </View>
  );
}
