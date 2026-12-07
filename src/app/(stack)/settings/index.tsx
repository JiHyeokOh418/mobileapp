import { Ionicons } from '@expo/vector-icons';
import { Fragment } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import type { MySettings } from '@/apis/mypage.api';
import { TextButton } from '@/components/common/Buttons';
import { Card } from '@/components/common/ListRow';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import Toggle from '@/components/mypage/Toggle';
import { useLogout } from '@/hooks/useLogout';
import { useSettings, useUpdateSettings, useWithdraw } from '@/hooks/useMypage';
import { goBack } from '@/lib/navigation';
import { colors } from '@/theme';

type ToggleKey = keyof MySettings;

const SECTIONS: { title: string; rows: { key: ToggleKey; label: string; caption?: string }[] }[] = [
  {
    title: '공유',
    rows: [
      { key: 'shareReport', label: '마음 리포트를 담당 선생님께 공유', caption: '감정·수면 기록 요약을 선생님이 함께 볼 수 있어요' },
      { key: 'shareDiary', label: '일기 내용도 공유하기', caption: '끄면 일기 본문은 빼고 공유해요' },
    ],
  },
  { title: '일기 분석', rows: [{ key: 'diaryAiConsent', label: '일기 AI 분석 동의', caption: '끄면 이후에 쓰는 일기는 분석하지 않아요' }] },
  { title: '화면', rows: [{ key: 'hideStats', label: '숫자·기록 현황 숨기기' }] },
];

function SectionLabel({ title }: { title: string }) {
  return <Text className="mb-2 mt-5 font-noto text-12 text-ink-muted">{title}</Text>;
}

function LinkLine({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} disabled={!onPress} className="h-[52px] flex-row items-center px-4 active:opacity-70">
      <Text className="flex-1 font-noto-medium text-15 text-ink">{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.chevron} />
    </Pressable>
  );
}

// 화면-15 설정 (S4)
export default function Settings() {
  const settings = useSettings();
  const update = useUpdateSettings();
  const withdraw = useWithdraw();
  const { requestLogout } = useLogout();

  const confirmWithdraw = () =>
    Alert.alert('회원 탈퇴', '탈퇴하면 그동안의 기록을 다시 볼 수 없어요. 정말 탈퇴할까요?', [
      { text: '조금 더 있을게요', style: 'cancel' },
      {
        text: '탈퇴하기',
        style: 'destructive',
        onPress: () =>
          withdraw.mutate(undefined, {
            onError: () => Alert.alert('잠시 처리하지 못했어요', '조금 뒤에 다시 시도해 주세요'),
          }),
      },
    ]);

  let body;
  if (settings.isPending) body = <LoadingView />;
  else if (settings.isError) body = <ErrorView onRetry={() => settings.refetch()} />;
  else
    body = SECTIONS.map((section) => (
      <Fragment key={section.title}>
        <SectionLabel title={section.title} />
        <Card>
          {section.rows.map((row, i) => (
            <Fragment key={row.key}>
              {i > 0 && <View className="mx-4 h-px bg-line" />}
              <View className="min-h-[60px] flex-row items-center gap-3 px-4 py-3">
                <View className="flex-1">
                  <Text className="font-noto-medium text-15 text-ink">{row.label}</Text>
                  {row.caption ? <Text className="mt-0.5 font-noto text-12 text-ink-muted">{row.caption}</Text> : null}
                </View>
                <Toggle
                  value={settings.data[row.key]}
                  onValueChange={(value) =>
                    update.mutate(
                      { [row.key]: value },
                      { onError: () => Alert.alert('잠시 바꾸지 못했어요', '조금 뒤에 다시 시도해 주세요') },
                    )
                  }
                  accessibilityLabel={row.label}
                />
              </View>
            </Fragment>
          ))}
        </Card>
      </Fragment>
    ));

  return (
    <ScreenContainer>
      <TitleBar title="설정" onPressBack={() => goBack('/mypage')} />
      {body}
      <SectionLabel title="계정" />
      <Card>
        {/* TODO: 약관·개인정보 동의 관리 화면 없음 (가입용 /signup/terms 는 뒤로 가면 로그아웃이라 재사용 불가) */}
        <LinkLine label="약관·개인정보 동의 관리" />
        <View className="mx-4 h-px bg-line" />
        <LinkLine label="로그아웃" onPress={requestLogout} />
      </Card>
      <TextButton label="회원 탈퇴" onPress={confirmWithdraw} disabled={withdraw.isPending} className="mt-6" />
    </ScreenContainer>
  );
}
