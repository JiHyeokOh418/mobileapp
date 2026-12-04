import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { MyProfile, MyProfileUpdate, UserGender } from '@/apis/mypage.api';
import CenterTitleBar from '@/components/layout/CenterTitleBar';
import ScreenContainer from '@/components/layout/ScreenContainer';
import LoadState from '@/components/mypage/LoadState';
import { fromDotDate, GENDER_LABEL, toDotDate, toSaveErrorMessage } from '@/components/mypage/myPageView';
import { useMyProfile, useUpdateProfileMutation } from '@/hooks/useMypage';
import { cn } from '@/lib/utils';
import { MYPAGE_IMAGES, NICKNAME_MAX } from '@/mocks/mypage';
import { colors } from '@/theme';

const GENDERS: { id: UserGender; label: string }[] = [
  { id: 'female', label: GENDER_LABEL.female },
  { id: 'male', label: GENDER_LABEL.male },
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

const goBack = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/mypage/profile');
};

// 03 내 정보 수정
export default function EditProfile() {
  const profileQuery = useMyProfile();
  const profile = profileQuery.data;

  return (
    <ScreenContainer className="bg-surface">
      <CenterTitleBar title="내 정보 수정" left={{ icon: 'chevron-back', accessibilityLabel: '뒤로가기', onPress: goBack }} />
      {profile ? (
        <EditForm profile={profile} />
      ) : (
        <LoadState
          isError={profileQuery.isError}
          errorText="내 정보를 불러오지 못했어요"
          onRetry={() => void profileQuery.refetch()}
          className="mt-7"
        />
      )}
    </ScreenContainer>
  );
}

/** 불러온 내 정보를 처음 값으로 쓰는 입력 폼. 저장할 때는 바뀐 값만 보낸다 */
function EditForm({ profile }: { profile: MyProfile }) {
  const insets = useSafeAreaInsets();
  const updateMutation = useUpdateProfileMutation();

  const initialBirth = toDotDate(profile.birthDate);
  const [nickname, setNickname] = useState(profile.nickname ?? '');
  const [name, setName] = useState(profile.name ?? '');
  const [birth, setBirth] = useState(initialBirth);
  const [gender, setGender] = useState<UserGender | null>(profile.gender);

  const birthIso = birth.trim() ? fromDotDate(birth) : null;
  const birthInvalid = birth.trim() !== '' && birthIso === null;
  const canSave = nickname.trim().length >= 2 && !birthInvalid && !updateMutation.isPending;

  const onSave = () => {
    const request: MyProfileUpdate = {};
    if (nickname.trim() !== (profile.nickname ?? '')) request.nickname = nickname.trim();
    // 이름·생년월일은 서버가 비우기를 지원하지 않아서, 빈 값이면 보내지 않는다
    if (name.trim() && name.trim() !== (profile.name ?? '')) request.name = name.trim();
    if (birthIso && birthIso !== profile.birthDate) request.birthDate = birthIso;
    if (gender && gender !== profile.gender) request.gender = gender;

    if (Object.keys(request).length === 0) {
      goBack();
      return;
    }
    updateMutation.mutate(request, { onSuccess: goBack });
  };

  return (
    <>
      <View className="mt-7 items-center">
        <View className="h-[88px] w-[88px] items-center justify-center rounded-full border border-primary bg-selected">
          <Image
            source={MYPAGE_IMAGES.mascotDefault}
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
        <TextInput value={name} onChangeText={setName} maxLength={50} accessibilityLabel="이름" className={INPUT} />
      </Field>

      <Field label="이메일" hint="이메일은 바꿀 수 없어요" className="mt-[22px]">
        <TextInput
          value={profile.email ?? ''}
          editable={false}
          accessibilityLabel="이메일, 바꿀 수 없음"
          className="flex-1 font-noto text-16 text-ink-faint"
        />
      </Field>

      <Field
        label="생년월일"
        hint={birthInvalid ? 'YYYY.MM.DD 형식으로 입력해 주세요' : undefined}
        className="mt-[22px]"
      >
        {/* TODO: 날짜 선택기 여부는 팀 결정 후 — 지금은 YYYY.MM.DD 직접 입력 */}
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

      {updateMutation.isError && (
        <Text className="mb-3 text-center font-noto text-13 text-danger" accessibilityLiveRegion="polite">
          {toSaveErrorMessage(updateMutation.error)}
        </Text>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSave, busy: updateMutation.isPending }}
        disabled={!canSave}
        onPress={onSave}
        className={cn('h-12 items-center justify-center rounded-card bg-primary active:opacity-80', !canSave && 'opacity-40')}
        style={{ marginBottom: insets.bottom }}
      >
        <Text className="font-noto-bold text-14 text-on-primary">{updateMutation.isPending ? '저장 중…' : '저장하기'}</Text>
      </Pressable>
    </>
  );
}
