import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import AuthPrimaryButton from '@/components/auth/AuthPrimaryButton';
import AuthScreenContainer from '@/components/auth/AuthScreenContainer';
import SignupHeader from '@/components/auth/SignupHeader';
import TermCheckRow from '@/components/auth/TermCheckRow';
import { cn } from '@/lib/utils';
import { signupTerms } from '@/mocks/auth';
import useSignupStore from '@/stores/useSignupStore';
import { colors } from '@/theme';

const SIGNUP_TOTAL_STEPS = 3;

// 회원가입 2/3 약관 동의 (소셜 가입 직후)
export default function SignupTerms() {
  const saved = useSignupStore();
  const [agreedIds, setAgreedIds] = useState<ReadonlySet<string>>(() => new Set(saved.agreedTermIds));

  const isAllAgreed = signupTerms.every((term) => agreedIds.has(term.id));
  const isRequiredAgreed = signupTerms.every((term) => !term.required || agreedIds.has(term.id));

  const toggleAll = () => {
    setAgreedIds(isAllAgreed ? new Set() : new Set(signupTerms.map((term) => term.id)));
  };

  const toggleTerm = (id: string) => {
    setAgreedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onPressNext = () => {
    saved.setAgreedTermIds([...agreedIds]);
    router.push('/signup/pet-name');
  };

  return (
    <AuthScreenContainer
      footer={<AuthPrimaryButton label="동의하고 계속하기" onPress={onPressNext} disabled={!isRequiredAgreed} />}
    >
      <SignupHeader step={2} totalSteps={SIGNUP_TOTAL_STEPS} onPressBack={() => router.back()} />

      <ScrollView className="flex-1" contentContainerClassName="pb-4" showsVerticalScrollIndicator={false}>
        <Text className="mt-6 font-noto-bold text-22 text-ink" accessibilityRole="header">
          약관에 동의해 주세요
        </Text>
        <Text className="mt-1 font-noto text-15 text-ink-hint">마음브릿지를 이용하려면 동의가 필요해요.</Text>

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isAllAgreed }}
          accessibilityLabel="전체 동의"
          onPress={toggleAll}
          className={cn(
            'mt-9 h-[60px] flex-row items-center gap-3 rounded-card border px-4 active:opacity-80',
            isAllAgreed ? 'border-primary bg-soft-blue' : 'border-input-line bg-surface',
          )}
        >
          <Ionicons
            name={isAllAgreed ? 'checkmark-circle' : 'checkmark-circle-outline'}
            size={26}
            color={isAllAgreed ? colors.primary : colors.unchecked}
          />
          <View className="flex-1">
            <Text className="font-noto-bold text-17 text-ink">전체 동의</Text>
            <Text className="font-noto text-12 text-ink-hint">선택 항목을 포함해 모두 동의해요</Text>
          </View>
        </Pressable>

        <View className="mt-3 px-4">
          {signupTerms.map((term) => (
            <TermCheckRow
              key={term.id}
              term={term}
              checked={agreedIds.has(term.id)}
              onToggle={() => toggleTerm(term.id)}
              // TODO: 약관 전문 화면(또는 웹뷰) 연결
            />
          ))}
        </View>

        <Text className="mt-4 font-noto text-12 text-ink-hint">
          선택 항목에 동의하지 않아도 서비스를 이용할 수 있어요.
        </Text>
      </ScrollView>
    </AuthScreenContainer>
  );
}
