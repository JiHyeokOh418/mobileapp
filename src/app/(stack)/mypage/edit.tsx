import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import CenterTitleBar from '@/components/layout/CenterTitleBar';
import ScreenContainer from '@/components/layout/ScreenContainer';
import { cn } from '@/lib/utils';
import { MYPAGE_IMAGES, NICKNAME_MAX, type Gender } from '@/constants/mypage';
import { editProfileDefaults } from '@/mocks/mypage';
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

// 03 내 정보 수정
export default function EditProfile() {
  const insets = useSafeAreaInsets();
  const [nickname, setNickname] = useState(editProfileDefaults.nickname);
  const [name, setName] = useState(editProfileDefaults.name);
  const [birth, setBirth] = useState(editProfileDefaults.birth);
  const [gender, setGender] = useState<Gender>(editProfileDefaults.gender);

  const canSave = nickname.trim().length >= 2;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/mypage/profile');
  };

  const onSave = () => {
    // TODO: 내 정보 수정 API 연결
    goBack();
  };

  return (
    <ScreenContainer className="bg-surface">
      <CenterTitleBar title="내 정보 수정" left={{ icon: 'chevron-back', accessibilityLabel: '뒤로가기', onPress: goBack }} />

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
        <TextInput value={name} onChangeText={setName} accessibilityLabel="이름" className={INPUT} />
      </Field>

      <Field label="이메일" hint="이메일은 바꿀 수 없어요" className="mt-[22px]">
        <TextInput
          value={editProfileDefaults.email}
          editable={false}
          accessibilityLabel="이메일, 바꿀 수 없음"
          className="flex-1 font-noto text-16 text-ink-faint"
        />
      </Field>

      <Field label="생년월일" className="mt-[22px]">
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
