import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';

import AuthLoginLink from '@/components/auth/AuthLoginLink';
import AuthPrimaryButton from '@/components/auth/AuthPrimaryButton';
import AuthScreenContainer from '@/components/auth/AuthScreenContainer';
import AuthTextField from '@/components/auth/AuthTextField';
import SignupHeader from '@/components/auth/SignupHeader';
import useSignupStore from '@/stores/useSignupStore';

const SIGNUP_TOTAL_STEPS = 3;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** 영문·숫자 포함 8자 이상 */
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

// 회원가입 1/3 계정 만들기
export default function SignupAccount() {
  const saved = useSignupStore();
  const [name, setName] = useState(saved.name);
  const [email, setEmail] = useState(saved.email);
  const [password, setPassword] = useState(saved.password);

  const isValid = name.trim().length > 0 && EMAIL_PATTERN.test(email.trim()) && PASSWORD_PATTERN.test(password);

  const onPressNext = () => {
    saved.setAccount({ name: name.trim(), email: email.trim(), password });
    router.push('/signup/pet-name');
  };

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AuthScreenContainer
        footer={
          <>
            <AuthPrimaryButton label="다음" onPress={onPressNext} disabled={!isValid} />
            <View className="h-2" />
            <AuthLoginLink onPressLogin={() => router.replace('/login')} />
          </>
        }
      >
        <SignupHeader step={1} totalSteps={SIGNUP_TOTAL_STEPS} onPressBack={() => router.back()} />

        <ScrollView
          className="flex-1"
          contentContainerClassName="pb-4"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text className="mt-6 font-noto-bold text-22 text-ink" accessibilityRole="header">
            계정을 만들어요
          </Text>
          <Text className="mt-1 font-noto text-15 text-ink-hint">이름, 이메일, 비밀번호만 있으면 돼요.</Text>

          <View className="mt-9 gap-5">
            <AuthTextField
              label="이름"
              placeholder="이름"
              value={name}
              onChangeText={setName}
              autoComplete="name"
              textContentType="name"
            />
            <AuthTextField
              label="이메일"
              placeholder="example@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
            />
            <AuthTextField
              label="비밀번호"
              placeholder="영문·숫자 포함 8자 이상"
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              secure
            />
          </View>

          <Text className="mt-8 font-noto text-13 text-ink-sub">의사 선생님은 소속 병원을 통해 계정을 받아요.</Text>
        </ScrollView>
      </AuthScreenContainer>
    </KeyboardAvoidingView>
  );
}
