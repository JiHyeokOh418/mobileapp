import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import ProfileCard from '@/components/mypage/ProfileCard';
import Toggle from '@/components/mypage/Toggle';
import { useCharacter } from '@/hooks/useCharacter';
import { useLogout } from '@/hooks/useLogout';
import { useMypageSummary, useProfile, useSettings, useUpdateSettings, useWithdraw } from '@/hooks/useMypage';
import { goBack } from '@/lib/navigation';
import { formatDate, toDate } from '@/lib/time';
import { colors } from '@/theme';

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Text className="mb-3 mt-[26px] font-noto-bold text-16 text-ink" accessibilityRole="header">
      {children}
    </Text>
  );
}

/** "2026.10.27" (없으면 '-') */
const dotDate = (value: string | null) => {
  if (!value) return '-';
  const d = toDate(value);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
};

function ShareRow(props: {
  title: string;
  desc: string;
  value: boolean;
  disabled: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View className="h-[58px] flex-row items-center gap-3">
      <View className="flex-1 gap-[3px]">
        <Text className="font-noto text-15 text-ink">{props.title}</Text>
        <Text className="font-noto text-12 text-ink-muted">{props.desc}</Text>
      </View>
      <Toggle
        value={props.value}
        onValueChange={props.onChange}
        disabled={props.disabled}
        accessibilityLabel={props.title}
      />
    </View>
  );
}

// 02 내 정보
export default function Profile() {
  const profile = useProfile();
  const summary = useMypageSummary().data;
  const stage = useCharacter().data?.title ?? null;
  // 공유 토글은 설정 캐시(S4 와 공용)를 써서 바로 반영한다
  const settings = useSettings();
  const updateSettings = useUpdateSettings();
  const withdraw = useWithdraw();
  const { requestLogout, isPending } = useLogout();

  const confirmWithdraw = () =>
    Alert.alert('회원 탈퇴', '탈퇴하면 기록과 포인트가 모두 사라지고 되돌릴 수 없어요. 정말 탈퇴할까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '탈퇴하기',
        style: 'destructive',
        onPress: () =>
          withdraw.mutate(undefined, {
            onError: () => Alert.alert('탈퇴하지 못했어요', '잠시 후 다시 시도해 주세요.'),
          }),
      },
    ]);

  if (profile.isPending || profile.isError) {
    return (
      <ScreenContainer>
        <TitleBar title="마이페이지" onPressBack={() => goBack('/mypage')} />
        {profile.isPending ? <LoadingView /> : <ErrorView onRetry={() => profile.refetch()} />}
      </ScreenContainer>
    );
  }

  const user = profile.data;
  const doctor = user.linkedDoctors[0] ?? null;
  const hideStats = (settings.data ?? user.setting).hideStats;
  const infoRows = [
    ['이름', user.name ?? '-'],
    ['이메일', user.email ?? '-'],
    ['생년월일', dotDate(user.birthDate)],
    ['가입일', dotDate(user.joinedAt)],
  ];

  return (
    <ScreenContainer>
      <TitleBar
        title="마이페이지"
        onPressBack={() => goBack('/mypage')}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="내 정보 수정"
            onPress={() => router.push('/mypage/edit')}
            className="rounded-full bg-soft-blue px-3.5 py-[7px] active:opacity-70"
          >
            <Text className="font-noto-bold text-13 text-primary">수정</Text>
          </Pressable>
        }
      />

      <View className="mt-3.5">
        <ProfileCard
          nickname={user.nickname}
          dateLabel={formatDate(summary?.profile.today ?? new Date())}
          stageLabel={stage}
          daysTogether={hideStats ? null : (summary?.profile.daysTogether ?? null)}
        />
      </View>

      <SectionTitle>기본 정보</SectionTitle>
      <View className="rounded-card-lg border border-line bg-surface px-4 py-1">
        {infoRows.map(([label, value]) => (
          <View key={label} className="h-[52px] flex-row items-center justify-between gap-4">
            <Text className="font-noto text-14 text-ink-muted">{label}</Text>
            <Text className="shrink font-noto-bold text-14 text-ink" numberOfLines={1}>
              {value}
            </Text>
          </View>
        ))}
      </View>

      <SectionTitle>연결된 진료</SectionTitle>
      {/* 내 담당 의사(S11)로 이동. 담당 선생님이 없으면 진료 연결 안내 */}
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/my-doctor')}
        accessibilityLabel={doctor ? `${doctor.hospitalName ?? ''}, ${doctor.name ?? ''} 선생님` : '연결된 선생님 없음, 진료 연결'}
        className="h-[67px] flex-row items-center gap-3 rounded-card-lg border border-line bg-surface px-4 active:opacity-70"
      >
        <View className="h-8 w-8 items-center justify-center rounded-full bg-soft-blue">
          <MaterialCommunityIcons name="stethoscope" size={18} color={colors.primary} />
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="font-noto-bold text-15 text-ink" numberOfLines={1}>
            {doctor ? (doctor.hospitalName ?? '연결된 병원') : '연결된 선생님이 없어요'}
          </Text>
          <Text className="font-noto text-12 text-ink-muted" numberOfLines={1}>
            {doctor
              ? `${doctor.name ?? ''} 선생님${doctor.nextAppointmentAt ? ` · 다음 진료 ${formatDate(doctor.nextAppointmentAt)}` : ''}`
              : '진료 연결에서 선생님을 찾아볼 수 있어요'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors['ink-muted']} />
      </Pressable>

      <SectionTitle>공유 설정</SectionTitle>
      <View className="rounded-card-lg border border-line bg-surface px-4 py-1">
        <ShareRow
          title="마음 리포트 선생님께 공유"
          desc="진료 전 기분 흐름을 함께 볼 수 있어요"
          value={(settings.data ?? user.setting).shareReport}
          disabled={!settings.isSuccess}
          onChange={(shareReport) => updateSettings.mutate({ shareReport })}
        />
        <ShareRow
          title="일기 내용 공유하기"
          desc="끄면 요약만 전달돼요"
          value={(settings.data ?? user.setting).shareDiary}
          disabled={!settings.isSuccess}
          onChange={(shareDiary) => updateSettings.mutate({ shareDiary })}
        />
      </View>

      <View className="mb-4 mt-[30px] flex-row justify-center gap-12">
        <Pressable accessibilityRole="button" hitSlop={8} onPress={requestLogout} disabled={isPending}>
          <Text className="font-noto text-13 text-ink-sub">로그아웃</Text>
        </Pressable>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={confirmWithdraw} disabled={withdraw.isPending}>
          <Text className="font-noto text-13 text-ink-faint underline">회원 탈퇴</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
