import { useState, type ReactNode } from 'react';
import { Alert, Image, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { MyProfile } from '@/apis/mypage.api';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import CenterTitleBar from '@/components/layout/CenterTitleBar';
import ScreenContainer from '@/components/layout/ScreenContainer';
import { getProfileImage, NICKNAME_MAX, type Gender } from '@/constants/mypage';
import { useProfile, useUpdateProfile } from '@/hooks/useMypage';
import { goBack } from '@/lib/navigation';
import { parseBirth } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

const GENDERS: { id: Gender; label: string }[] = [
  { id: 'female', label: '여성' },
  { id: 'male', label: '남성' },
];

function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <View className={className}>
      <Text className="font-noto-bold text-11 text-ink-sub">{label}</Text>
      <View className="mt-1 h-[46px] flex-row items-center border-b-[1.5px] border-divider">{children}</View>
      {hint && <Text className="mt-[9px] font-noto text-12 text-ink-muted">{hint}</Text>}
    </View>
  );
}

const INPUT = 'flex-1 font-noto text-16 text-ink';

const close = () => goBack('/mypage/profile');

// 03 내 정보 수정 (GET·PATCH /mypage/profile)
export default function EditProfileScreen() {
  const profile = useProfile();
  if (profile.isSuccess) return <EditProfile profile={profile.data} />;
  return (
    <ScreenContainer className="bg-surface">
      <CenterTitleBar title="내 정보 수정" left={{ icon: 'chevron-back', accessibilityLabel: '뒤로가기', onPress: close }} />
      {profile.isPending ? <LoadingView /> : <ErrorView onRetry={() => profile.refetch()} />}
    </ScreenContainer>
  );
}

function EditProfile({ profile }: { profile: MyProfile }) {
  const insets = useSafeAreaInsets();
  const update = useUpdateProfile();
  const [nickname, setNickname] = useState(profile.nickname ?? '');
  const [name, setName] = useState(profile.name ?? '');
  const [birth, setBirth] = useState(profile.birthDate?.replaceAll('-', '.') ?? '');
  const [gender, setGender] = useState<Gender | null>(profile.gender);

  const birthDate = birth.trim() ? parseBirth(birth) : null;
  const birthInvalid = birth.trim() !== '' && birthDate === null;
  const canSave = nickname.trim().length >= 2 && !birthInvalid && !update.isPending;

  const onSave = () => {
    if (!canSave) return;
    update.mutate(
      {
        nickname: nickname.trim(),
        ...(name.trim() ? { name: name.trim() } : {}),
        ...(gender ? { gender } : {}),
        ...(birthDate ? { birthDate } : {}),
      },
      { onSuccess: close, onError: () => Alert.alert('저장하지 못했어요', '잠시 후 다시 시도해 주세요.') },
    );
  };

  return (
    <ScreenContainer className="bg-surface">
      <CenterTitleBar title="내 정보 수정" left={{ icon: 'chevron-back', accessibilityLabel: '뒤로가기', onPress: close }} />

      <View className="mt-7 items-center">
        <View className="h-[88px] w-[88px] items-center justify-center rounded-full border border-primary bg-selected">
          <Image
            source={getProfileImage(profile.profileImage).source}
            resizeMode="contain"
            style={{ width: 48, height: 50 }}
            accessibilityLabel="프로필 캐릭터"
          />
        </View>
      </View>

      <Field label="닉네임" hint={`마음이가 불러 줄 이름이에요 · 2~${NICKNAME_MAX}자`} className="mt-6">
        <TextInput
          value={nickname}
          onChangeText={setNickname}
          maxLength={NICKNAME_MAX}
          accessibilityLabel="닉네임"
          className={INPUT}
        />
        <Text className="font-noto text-13 text-ink-faint">
          {nickname.length} / {NICKNAME_MAX}
        </Text>
      </Field>

      <Field label="이름" className="mt-6">
        <TextInput value={name} onChangeText={setName} accessibilityLabel="이름" className={INPUT} />
      </Field>

      <Field label="이메일" hint="이메일은 바꿀 수 없어요" className="mt-[22px]">
        <TextInput
          value={profile.email ?? ''}
          editable={false}
          accessibilityLabel="이메일, 바꿀 수 없음"
          className="flex-1 font-noto text-16 text-ink-faint"
        />
      </Field>

      <Field label="생년월일" hint={birthInvalid ? 'YYYY.MM.DD 형식으로 적어 주세요' : undefined} className="mt-[22px]">
        {/* TODO(팀 확인): 날짜 선택기 여부는 팀 결정 후 — 지금은 YYYY.MM.DD 직접 입력 */}
        <TextInput
          value={birth}
          onChangeText={setBirth}
          placeholder="YYYY.MM.DD"
          placeholderTextColor={colors['ink-faint']}
          keyboardType="numbers-and-punctuation"
          maxLength={10}
          accessibilityLabel="생년월일"
          className={INPUT}
        />
      </Field>

      <Text className="mt-[22px] font-noto-bold text-11 text-ink-sub">성별</Text>
      <View className="mt-2 flex-row gap-2" accessibilityRole="radiogroup">
        {GENDERS.map((g) => {
          const selected = gender === g.id;
          return (
            <Pressable
              key={g.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => setGender(g.id)}
              className={cn(
                'h-9 justify-center rounded-full border px-4',
                selected ? 'border-accent-blue bg-primary' : 'border-divider bg-surface',
              )}
            >
              <Text className={cn('text-14', selected ? 'font-noto-bold text-on-primary' : 'font-noto text-ink-sub')}>
                {g.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View className="min-h-8 flex-1" />

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSave }}
        disabled={!canSave}
        onPress={onSave}
        className={cn('h-12 items-center justify-center rounded-card bg-primary active:opacity-80', !canSave && 'opacity-40')}
        style={{ marginBottom: insets.bottom }}
      >
        <Text className="font-noto-bold text-14 text-on-primary">저장하기</Text>
      </Pressable>
    </ScreenContainer>
  );
}
