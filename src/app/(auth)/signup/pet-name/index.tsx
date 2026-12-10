import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';

import AuthPrimaryButton from '@/components/auth/AuthPrimaryButton';
import AuthScreenContainer from '@/components/auth/AuthScreenContainer';
import SignupHeader, { SIGNUP_TOTAL_STEPS } from '@/components/auth/SignupHeader';
import CharacterFigure from '@/components/character/CharacterFigure';
import { getExpressionId } from '@/components/character/characterAssets';
import { PET_NAME_MAX_LENGTH } from '@/constants/auth';
import { useRenameCharacter } from '@/hooks/useCharacter';
import { resetTo } from '@/lib/navigation';
import useSignupStore from '@/stores/useSignupStore';
import { colors } from '@/theme';

/** 이름을 기다리는 마음이: 새싹(1단계) + 슬픈 표정 (움직이는 그림) */
const WAITING_CHARACTER = { level: 1, expressionId: getExpressionId('sad') };

const SAVE_ERROR_MESSAGE = '이름을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.';

// 회원가입 2/2 마음이 이름 짓기 (약관 동의 다음)
export default function SignupPetName() {
  const saved = useSignupStore();
  const [petName, setPetName] = useState(saved.petName);

  const trimmed = petName.trim();
  const isValid = trimmed.length > 0;

  const renameMutation = useRenameCharacter();

  // 이름을 캐릭터에 저장하고 홈으로 (서버가 앞뒤 공백을 지우지만 보내기 전에도 지운다)
  const onPressNext = () => {
    if (renameMutation.isPending) return;
    renameMutation.mutate(trimmed, {
      onSuccess: () => {
        saved.reset();
        resetTo('/home');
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
        <SignupHeader step={2} totalSteps={SIGNUP_TOTAL_STEPS} onPressBack={() => router.back()} />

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

          {/* 높이 168: 화면 가운데에 크게. 로그인 화면 마음이와 같은 비율(0.68) */}
          <CharacterFigure {...WAITING_CHARACTER} className="mt-8 h-[168px] w-[114px]" accessibilityLabel="마음이 캐릭터" />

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
    </KeyboardAvoidingView>
  );
}
