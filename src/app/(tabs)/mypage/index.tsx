import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import Emoji, { type EmojiName } from '@/components/common/Emoji';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import MyPageSkyHeader, { MYPAGE_CARD_OVERLAP } from '@/components/mypage/MyPageSkyHeader';
import ProfileCard from '@/components/mypage/ProfileCard';
import ShortcutTile from '@/components/mypage/ShortcutTile';
import Toggle from '@/components/mypage/Toggle';
import type { HomeSceneId } from '@/constants/homeScene';
import { scoreToWeather } from '@/constants/mypage';
import { useCharacter } from '@/hooks/useCharacter';
import { useLogout } from '@/hooks/useLogout';
import { useMypageSummary, useUpdateSettings } from '@/hooks/useMypage';
import { useTodayMood } from '@/hooks/useRecord';
import { formatDate } from '@/lib/time';
import { colors } from '@/theme';

// 캘린더·일기는 마이페이지 스택 안에서 열어 뒤로가기가 마이페이지로 돌아오게 한다 (기록 탭에서는 /record/...)
// 바로가기의 새 소식 점은 API 가 없어 표시하지 않는다
const SHORTCUTS: { label: string; icon: EmojiName; href: Href }[] = [
  { label: '캘린더', icon: 'spiral_calendar', href: '/mypage/calendar' },
  { label: '마음 일기', icon: 'notebook_with_decorative_cover', href: '/mypage/diary' },
  { label: '마음 돌아보기', icon: 'chart_increasing', href: '/mypage/review' },
  { label: '진료 연결', icon: 'hospital', href: '/my-doctor' },
];

/** 설정 줄 3D 아이콘 (배경 없이, 자리는 36 유지) */
function IconSquare({ icon }: { icon: EmojiName }) {
  return (
    <View className="h-9 w-9 items-center justify-center">
      <Emoji name={icon} size={28} />
    </View>
  );
}

function LinkRow({ icon, label, onPress }: { icon: EmojiName; label: string; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-[52px] flex-row items-center gap-3 px-4 active:opacity-70"
    >
      <IconSquare icon={icon} />
      <Text className="flex-1 font-noto text-15 text-ink">{label}</Text>
      <Ionicons name="chevron-forward" size={20} color={colors['ink-muted']} />
    </Pressable>
  );
}

// 01 마이페이지 메인 (진입: 홈 사용자 초상화 → router.push('/mypage'))
export default function MyPage() {
  const summary = useMypageSummary();
  const stage = useCharacter().data?.title ?? null;
  const updateSettings = useUpdateSettings();
  const { requestLogout } = useLogout();
  const hideStats = summary.data?.setting.hideStats ?? false;
  // 오늘 마음 기록 → 하늘 띠 날씨 (기록이 없으면 새벽 하늘). 홈·기록 탭과 같은 장면
  const todayMood = useTodayMood().data;
  const sceneId: HomeSceneId = todayMood ? scoreToWeather(todayMood.moodScore).id : 'none';

  return (
    <ScreenContainer>
      {/* 예전 제목(검정 글씨)은 하늘 띠 안으로 옮겼다 */}
      <MyPageSkyHeader sceneId={sceneId} />

      {/* 프로필 카드는 하늘 띠 아래쪽에 겹쳐 올라온다 (뒤에 오는 형제라 띠 위에 그려진다) */}
      <View style={{ marginTop: -MYPAGE_CARD_OVERLAP }}>
        {summary.isPending ? (
          <LoadingView />
        ) : summary.isError ? (
          <ErrorView onRetry={() => summary.refetch()} />
        ) : (
          <ProfileCard
            nickname={summary.data.profile.nickname}
            profileImage={summary.data.profile.profileImage}
            dateLabel={formatDate(summary.data.profile.today)}
            stageLabel={stage}
            daysTogether={hideStats ? null : summary.data.profile.daysTogether}
            tone="glass"
          />
        )}
      </View>

      <View className="mt-6 flex-row gap-2">
        {SHORTCUTS.map((item) => (
          <ShortcutTile key={item.label} label={item.label} icon={item.icon} onPress={() => router.push(item.href)} />
        ))}
      </View>

      <Text className="mt-7 font-noto-bold text-16 text-ink" accessibilityRole="header">
        설정
      </Text>
      <View className="mt-3 rounded-card-lg border border-line bg-surface py-1">
        <LinkRow icon="bust_in_silhouette" label="내 정보" onPress={() => router.push('/mypage/profile')} />
        <LinkRow icon="gear" label="앱 설정" onPress={() => router.push('/settings')} />
        <View className="h-[52px] flex-row items-center gap-3 px-4">
          <IconSquare icon="see_no_evil_monkey" />
          <Text className="flex-1 font-noto text-15 text-ink">숫자·기록 현황 숨기기</Text>
          {/* 앱 설정(S4)의 같은 항목과 PATCH /mypage/settings 값을 같이 쓴다 */}
          <Toggle
            value={hideStats}
            onValueChange={(value) => updateSettings.mutate({ hideStats: value })}
            disabled={!summary.isSuccess}
            accessibilityLabel="숫자·기록 현황 숨기기"
          />
        </View>
        {/* 고객센터는 화면·API 가 없어 숨김 */}
        <LinkRow icon="door" label="로그아웃" onPress={requestLogout} />
      </View>
    </ScreenContainer>
  );
}
