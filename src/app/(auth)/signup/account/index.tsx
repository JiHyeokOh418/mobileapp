import { router } from 'expo-router';
import { Text, View } from 'react-native';

import AuthLoginLink from '@/components/auth/AuthLoginLink';
import AuthScreenContainer from '@/components/auth/AuthScreenContainer';
import MascotImage from '@/components/auth/MascotImage';
import SignupHeader from '@/components/auth/SignupHeader';
import SocialLoginButtons, { type SocialProvider } from '@/components/auth/SocialLoginButtons';
import { useSocialLogin } from '@/hooks/useSocialLogin';
import { MASCOT_SOURCE } from '@/mocks/auth';

const SIGNUP_TOTAL_STEPS = 3;

// 회원가입 1/3 계정 만들기 (소셜 가입만 지원)
export default function SignupAccount() {
  const { login, isPending, error } = useSocialLogin();

  // 소셜 로그인과 같은 흐름: 신규 회원은 약관 동의로, 이미 가입한 회원은 홈으로 이동한다 (useSocialLogin 이 처리)
  const onPressSocial = (provider: SocialProvider) => {
    login(provider);
  };

  return (
    <AuthScreenContainer
      footer={
        <>
          {error && <Text className="mb-3 text-center font-noto text-14 text-ink-sub">{error}</Text>}
          <SocialLoginButtons onPressProvider={onPressSocial} actionLabel="시작하기" disabled={isPending} />
          <View className="h-2" />
          <AuthLoginLink onPressLogin={() => router.replace('/login')} />
        </>
      }
    >
      <SignupHeader step={1} totalSteps={SIGNUP_TOTAL_STEPS} onPressBack={() => router.back()} />

      <Text className="mt-6 font-noto-bold text-22 text-ink" accessibilityRole="header">
        계정을 만들어요
      </Text>
      <Text className="mt-1 font-noto text-15 text-ink-hint">자주 쓰는 계정으로 간편하게 가입해요.</Text>

      <View className="flex-1 items-center justify-center">
        <MascotImage source={MASCOT_SOURCE} sizeClassName="h-[150px] w-[130px]" />
      </View>
    </AuthScreenContainer>
  );
}
