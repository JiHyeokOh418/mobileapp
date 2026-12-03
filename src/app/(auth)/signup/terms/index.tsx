import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Pressable, ScrollView, Text, View } from 'react-native';

import { getMyConsents, logout, updateMyConsents, type ConsentType } from '@/apis/auth.api';
import { ApiError, clearSession, goToEntry } from '@/apis/client';
import AuthPrimaryButton from '@/components/auth/AuthPrimaryButton';
import AuthScreenContainer from '@/components/auth/AuthScreenContainer';
import SignupHeader, { SIGNUP_TOTAL_STEPS } from '@/components/auth/SignupHeader';
import TermCheckRow from '@/components/auth/TermCheckRow';
import { cn } from '@/lib/utils';
import useAuthStore from '@/stores/useAuthStore';
import { colors } from '@/theme';

const SAVE_ERROR_MESSAGE = '동의를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.';

// 회원가입 1/2 약관 동의 (소셜 가입 직후)
// 동의서 버전이 바뀌어 기존 회원이 다시 동의하는 경우에도 이 화면을 쓴다 (앱 시작·403 CONSENT_REQUIRED 에서 이동)
export default function SignupTerms() {
  // 다른 계정으로 다시 로그인했을 때 이전 계정의 동의 상태가 보이지 않도록 캐시하지 않는다
  const consentsQuery = useQuery({ queryKey: ['consents', 'me'], queryFn: getMyConsents, gcTime: 0 });
  const items = consentsQuery.data?.items ?? [];
  // 한 번이라도 동의한 항목이 있으면 이미 가입한 회원의 다시 동의 → 동의 후 마음이 이름 대신 홈으로
  const isReconsent = items.some((item) => item.agreedVersion);

  // 사용자가 체크를 바꾸기 전에는 서버의 agreed 를 그대로 보여 준다
  const [checkedTypes, setCheckedTypes] = useState<ReadonlySet<ConsentType> | null>(null);
  const checked =
    checkedTypes ?? new Set(items.filter((item) => item.agreed).map((item) => item.consentType));

  const isAllAgreed = items.length > 0 && items.every((item) => checked.has(item.consentType));
  const isRequiredAgreed = items.every((item) => !item.isRequired || checked.has(item.consentType));

  const saveMutation = useMutation({
    mutationFn: updateMyConsents,
    onSuccess: (result) => {
      if (!result.requiredCompleted) return;
      useAuthStore.getState().setNeedsConsent(false);
      if (isReconsent) router.replace('/home');
      else router.push('/signup/pet-name');
    },
    onError: (error) => console.warn('[SignupTerms] save failed', error),
  });

  let saveError: string | null = null;
  if (saveMutation.error) {
    saveError =
      saveMutation.error instanceof ApiError && saveMutation.error.status === 400
        ? saveMutation.error.detail
        : SAVE_ERROR_MESSAGE;
  } else if (saveMutation.data && !saveMutation.data.requiredCompleted) {
    saveError = SAVE_ERROR_MESSAGE;
  }

  // 뒤로 가기 = 가입 그만두기: 로그아웃하고 진입점(→ 로그인 화면)으로. 이미 로그인된 상태라 로그인 화면으로 그냥 돌아가지 않는다
  const isLeavingRef = useRef(false);
  const leaveSignup = useCallback(async () => {
    if (isLeavingRef.current) return;
    isLeavingRef.current = true;
    try {
      await logout();
    } catch (error) {
      // 서버 로그아웃이 실패해도 앱의 로그인 상태는 지운다
      console.warn('[SignupTerms] logout failed', error);
    }
    await clearSession();
    goToEntry();
  }, []);

  // 안드로이드 하드웨어 뒤로 가기도 같은 동작 (이 화면이 맨 위일 때만. 마음이 이름 화면의 뒤로 가기는 건드리지 않는다)
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        void leaveSignup();
        return true;
      });
      return () => subscription.remove();
    }, [leaveSignup]),
  );

  const toggleAll = () => {
    setCheckedTypes(isAllAgreed ? new Set() : new Set(items.map((item) => item.consentType)));
  };

  const toggleTerm = (type: ConsentType) => {
    const next = new Set(checked);
    if (next.has(type)) {
      next.delete(type);
      // 국외 이전을 끄면 AI 분석도 끈다 (AI 분석은 국외 이전 동의가 있어야 한다 → 서버 400 방지)
      if (type === 'overseas_transfer') next.delete('ai_analysis');
    } else {
      next.add(type);
      // AI 분석을 켜면 국외 이전도 켠다 (해외 AI API 로 보내야 분석할 수 있다)
      if (type === 'ai_analysis') next.add('overseas_transfer');
    }
    setCheckedTypes(next);
  };

  const onPressNext = () => {
    if (saveMutation.isPending) return;
    // 체크하지 않은 선택 항목도 agreed: false 로 함께 보낸다
    saveMutation.mutate(items.map((item) => ({ consentType: item.consentType, agreed: checked.has(item.consentType) })));
  };

  const isLoaded = consentsQuery.isSuccess;

  return (
    <AuthScreenContainer
      footer={
        <>
          {saveError && <Text className="mb-3 text-center font-noto text-14 text-ink-sub">{saveError}</Text>}
          <AuthPrimaryButton
            label="동의하고 계속하기"
            onPress={onPressNext}
            disabled={!isLoaded || !isRequiredAgreed || saveMutation.isPending}
          />
        </>
      }
    >
      {isReconsent ? (
        <SignupHeader onPressBack={() => void leaveSignup()} />
      ) : (
        <SignupHeader step={1} totalSteps={SIGNUP_TOTAL_STEPS} onPressBack={() => void leaveSignup()} />
      )}

      <ScrollView className="flex-1" contentContainerClassName="pb-4" showsVerticalScrollIndicator={false}>
        {/* 다시 동의 문구는 임시 (피그마가 정해지면 다시 맞춘다) */}
        <Text className="mt-6 font-noto-bold text-22 text-ink" accessibilityRole="header">
          {isReconsent ? '바뀐 약관에 다시 동의해 주세요' : '약관에 동의해 주세요'}
        </Text>
        <Text className="mt-1 font-noto text-15 text-ink-hint">
          {isReconsent ? '약관이 바뀌어 다시 동의가 필요해요.' : '마음브릿지를 이용하려면 동의가 필요해요.'}
        </Text>

        {consentsQuery.isPending ? (
          <View className="h-40 items-center justify-center">
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : consentsQuery.isError ? (
          <View className="h-40 items-center justify-center gap-3">
            <Text className="font-noto text-14 text-ink-sub">약관을 불러오지 못했어요</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void consentsQuery.refetch()}
              className="h-9 justify-center rounded-full border border-divider bg-surface px-4 active:opacity-70"
            >
              <Text className="font-noto-bold text-13 text-accent-blue">다시 시도</Text>
            </Pressable>
          </View>
        ) : (
          <>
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
              {items.map((item) => (
                <TermCheckRow
                  key={item.consentType}
                  term={item}
                  checked={checked.has(item.consentType)}
                  onToggle={() => toggleTerm(item.consentType)}
                  // TODO: 약관 전문 화면(또는 웹뷰) 연결 (서버 응답에 전문이 아직 없다)
                />
              ))}
            </View>

            <Text className="mt-4 font-noto text-12 text-ink-hint">
              선택 항목에 동의하지 않아도 서비스를 이용할 수 있어요.
            </Text>
          </>
        )}
      </ScrollView>
    </AuthScreenContainer>
  );
}
