import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import ProfileCard from '@/components/mypage/ProfileCard';
import Toggle from '@/components/mypage/Toggle';
import { useCharacter } from '@/hooks/useCharacter';
import { useLogout } from '@/hooks/useLogout';
import { useMypageSummary, useUpdateSettings } from '@/hooks/useMypage';
import { formatDate } from '@/lib/time';
import { colors } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

// 캘린더·일기는 마이페이지 스택 안에서 열어 뒤로가기가 마이페이지로 돌아오게 한다 (기록 탭에서는 /record/...)
// 바로가기의 새 소식 점은 API 가 없어 표시하지 않는다
const SHORTCUTS: { label: string; icon: IconName; href: Href }[] = [
  { label: '캘린더', icon: 'calendar', href: '/mypage/calendar' },
  { label: '마음 일기', icon: 'book', href: '/mypage/diary' },
  { label: '마음 돌아보기', icon: 'partly-sunny', href: '/mypage/review' },
  { label: '진료 연결', icon: 'chatbubble-ellipses', href: '/my-doctor' },
];

function IconCircle({ icon }: { icon: IconName }) {
  return (
    <View className="h-8 w-8 items-center justify-center rounded-full bg-soft-blue">
      <Ionicons name={icon} size={18} color={colors.primary} />
    </View>
  );
}

function LinkRow({ icon, label, onPress }: { icon: IconName; label: string; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-[52px] flex-row items-center gap-3 px-4 active:opacity-70"
    >
      <IconCircle icon={icon} />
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

  return (
    <ScreenContainer>
      <Text className="mt-1 font-noto-bold text-22 text-ink" accessibilityRole="header">
        마이페이지
      </Text>

      <View className="mt-4">
        {summary.isPending ? (
          <LoadingView />
        ) : summary.isError ? (
          <ErrorView onRetry={() => summary.refetch()} />
        ) : (
          <ProfileCard
            nickname={summary.data.profile.nickname}
            dateLabel={formatDate(summary.data.profile.today)}
            stageLabel={stage}
            daysTogether={hideStats ? null : summary.data.profile.daysTogether}
          />
        )}
      </View>

      <View className="mt-6 flex-row gap-2">
        {SHORTCUTS.map((item) => (
          <Pressable
            key={item.label}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={() => router.push(item.href)}
            className="flex-1 items-center gap-2.5 active:opacity-70"
          >
            <View className="h-[63px] w-full items-center justify-center rounded-card border border-line bg-surface">
              <Ionicons name={item.icon} size={26} color={colors.primary} />
            </View>
            <Text className="font-noto-medium text-13 text-ink">{item.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text className="mt-7 font-noto-bold text-16 text-ink" accessibilityRole="header">
        설정
      </Text>
      <View className="mt-3 rounded-card-lg border border-line bg-surface py-1">
        <LinkRow icon="person-outline" label="내 정보" onPress={() => router.push('/mypage/profile')} />
        <LinkRow icon="settings-outline" label="앱 설정" onPress={() => router.push('/settings')} />
        <View className="h-[52px] flex-row items-center gap-3 px-4">
          <IconCircle icon="eye-off-outline" />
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
        <LinkRow icon="log-out-outline" label="로그아웃" onPress={requestLogout} />
      </View>
    </ScreenContainer>
  );
}
