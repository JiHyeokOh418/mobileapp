import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import AuthPrimaryButton from '@/components/auth/AuthPrimaryButton';
import AuthScreenContainer from '@/components/auth/AuthScreenContainer';
import SignupHeader, { SIGNUP_TOTAL_STEPS } from '@/components/auth/SignupHeader';
import ProfileImageSheet from '@/components/mypage/ProfileImageSheet';
import { PET_NAME_MAX_LENGTH } from '@/constants/auth';
import { getProfileImage } from '@/constants/mypage';
import { useRenameCharacter } from '@/hooks/useCharacter';
import { useProfile } from '@/hooks/useMypage';
import { goBack } from '@/lib/navigation';
import useSignupStore from '@/stores/useSignupStore';
import { colors } from '@/theme';

const SAVE_ERROR_MESSAGE = '이름을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.';

// 회원가입 2/2 마음이 이름 짓기 (약관 동의 다음)
export default function SignupPetName() {
  const saved = useSignupStore();
  const [petName, setPetName] = useState(saved.petName);

  const trimmed = petName.trim();
  const isValid = trimmed.length > 0;

  const renameMutation = useRenameCharacter();

  // 프로필 그림: 고르면 바로 내 프로필 그림으로 저장된다 (ProfileImageSheet). 불러오기 전·미설정이면 기본 그림
  const profileImage = useProfile().data?.profileImage ?? null;
  const image = getProfileImage(profileImage);
  const [sheetOpen, setSheetOpen] = useState(false);

  // 이름을 캐릭터에 저장하고 홈으로 (서버가 앞뒤 공백을 지우지만 보내기 전에도 지운다)
  const onPressNext = () => {
    if (renameMutation.isPending) return;
    renameMutation.mutate(trimmed, {
      onSuccess: () => {
        saved.reset();
        router.replace('/home');
      },
      onError: (error) => console.warn('[SignupPetName] save failed', error),
    });
  };

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AuthScreenContainer
        // 소셜 가입으로 이미 로그인한 상태라 "로그인" 링크는 두지 않는다
        footer={
          <>
            {renameMutation.isError && (
              <Text className="mb-3 text-center font-noto text-14 text-ink-sub">{SAVE_ERROR_MESSAGE}</Text>
            )}
            <AuthPrimaryButton label="다음" onPress={onPressNext} disabled={!isValid || renameMutation.isPending} />
          </>
        }
      >
        <SignupHeader step={2} totalSteps={SIGNUP_TOTAL_STEPS} onPressBack={() => goBack('/signup/terms')} />

        <ScrollView
          className="flex-1"
          contentContainerClassName="items-center pb-4"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text className="mt-6 text-center font-noto-bold text-22 text-ink" accessibilityRole="header">
            반가워요!{'\n'}
            <Text className="text-primary">마음이의 이름</Text>을 지어주세요
          </Text>
          <Text className="mt-1 font-noto text-15 text-ink-hint">부르기 쉬운 이름일수록 더 빨리 친해져요</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`프로필 그림 고르기, 지금 ${image.label}`}
            onPress={() => setSheetOpen(true)}
            className="mt-8 h-[168px] w-[168px] items-center justify-center rounded-full border border-input-line bg-fill active:opacity-80"
          >
            {/* 웹에서 Image className 크기가 원본 크기 inline style 에 덮여서 style 로 지정 */}
            <Image source={image.source} resizeMode="contain" style={{ width: 112, height: 115 }} />
            {/* 바꿀 수 있다는 표시 (오른쪽 아래 연필) */}
            <View className="absolute -bottom-1 -right-1 h-9 w-9 items-center justify-center rounded-full border-4 border-surface bg-primary">
              <Ionicons name="pencil" size={14} color={colors['on-primary']} />
            </View>
          </Pressable>

          <View className="mt-12 w-60 flex-row items-center border-b-2 border-primary pb-2">
            <TextInput
              value={petName}
              onChangeText={setPetName}
              maxLength={PET_NAME_MAX_LENGTH}
              placeholder="이름 입력"
              placeholderTextColor={colors['ink-hint']}
              accessibilityLabel="마음이 이름"
              returnKeyType="done"
              className="flex-1 py-0 pl-8 text-center font-noto-bold text-18 text-ink"
            />
            <Text className="w-8 text-right font-noto text-13 text-primary">
              {petName.length}/{PET_NAME_MAX_LENGTH}
            </Text>
          </View>

          {isValid && (
            <View className="mt-6 items-center gap-1.5" accessibilityLiveRegion="polite">
              <Ionicons name="checkmark-circle" size={22} color={colors.done} />
              <Text className="font-noto text-13 text-ink-sub">사용할 수 있는 이름이에요.</Text>
            </View>
          )}
        </ScrollView>
      </AuthScreenContainer>

      <ProfileImageSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} value={profileImage} />
    </KeyboardAvoidingView>
  );
}
