import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import ProfileCard from '@/components/mypage/ProfileCard';
import Toggle from '@/components/mypage/Toggle';
import { useLogout } from '@/hooks/useLogout';
import { myPageUser, shareSettings } from '@/mocks/mypage';
import { colors } from '@/theme';

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Text className="mb-3 mt-[26px] font-noto-bold text-16 text-ink" accessibilityRole="header">
      {children}
    </Text>
  );
}

function ShareRow(props: { title: string; desc: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View className="h-[58px] flex-row items-center gap-3">
      <View className="flex-1 gap-[3px]">
        <Text className="font-noto text-15 text-ink">{props.title}</Text>
        <Text className="font-noto text-12 text-ink-muted">{props.desc}</Text>
      </View>
      <Toggle value={props.value} onValueChange={props.onChange} accessibilityLabel={props.title} />
    </View>
  );
}

// 02 내 정보
export default function Profile() {
  const user = myPageUser;
  const [shareReport, setShareReport] = useState(shareSettings.moodReport);
  const [shareDiary, setShareDiary] = useState(shareSettings.diaryContent);
  const { requestLogout, isPending } = useLogout();

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/mypage');
  };

  const infoRows = [
    ['이름', user.name],
    ['이메일', user.email],
    ['생년월일', user.birth],
    ['가입일', user.joinedAt],
  ];

  return (
    <ScreenContainer>
      <TitleBar
        title="마이페이지"
        onPressBack={goBack}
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
        <ProfileCard user={user} />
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
      {/* TODO: 연결된 진료 상세 화면 */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${user.clinic.hospital}, ${user.clinic.doctor}, 다음 진료 ${user.clinic.nextVisit}`}
        className="h-[67px] flex-row items-center gap-3 rounded-card-lg border border-line bg-surface px-4 active:opacity-70"
      >
        <View className="h-8 w-8 items-center justify-center rounded-full bg-soft-blue">
          <MaterialCommunityIcons name="stethoscope" size={18} color={colors.primary} />
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="font-noto-bold text-15 text-ink" numberOfLines={1}>
            {user.clinic.hospital}
          </Text>
          <Text className="font-noto text-12 text-ink-muted" numberOfLines={1}>
            {user.clinic.doctor} · 다음 진료 {user.clinic.nextVisit}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors['ink-muted']} />
      </Pressable>

      <SectionTitle>공유 설정</SectionTitle>
      <View className="rounded-card-lg border border-line bg-surface px-4 py-1">
        <ShareRow
          title="마음 리포트 선생님께 공유"
          desc="진료 전 기분 흐름을 함께 볼 수 있어요"
          value={shareReport}
          onChange={setShareReport}
        />
        <ShareRow title="일기 내용 공유하기" desc="끄면 요약만 전달돼요" value={shareDiary} onChange={setShareDiary} />
      </View>

      {/* TODO: 회원 탈퇴 처리 */}
      <View className="mb-4 mt-[30px] flex-row justify-center gap-12">
        <Pressable accessibilityRole="button" hitSlop={8} onPress={requestLogout} disabled={isPending}>
          <Text className="font-noto text-13 text-ink-sub">로그아웃</Text>
        </Pressable>
        <Pressable accessibilityRole="button" hitSlop={8}>
          <Text className="font-noto text-13 text-ink-faint underline">회원 탈퇴</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
