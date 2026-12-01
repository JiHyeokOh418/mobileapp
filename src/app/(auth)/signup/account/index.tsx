import { router } from 'expo-router';
import { Text, View } from 'react-native';

import AuthLoginLink from '@/components/auth/AuthLoginLink';
import AuthScreenContainer from '@/components/auth/AuthScreenContainer';
import MascotImage from '@/components/auth/MascotImage';
import SignupHeader from '@/components/auth/SignupHeader';
import SocialLoginButtons, { type SocialProvider } from '@/components/auth/SocialLoginButtons';
import { MASCOT_SOURCE } from '@/mocks/auth';
import useSignupStore from '@/stores/useSignupStore';

const SIGNUP_TOTAL_STEPS = 3;

// 회원가입 1/3 계정 만들기 (소셜 가입만 지원)
export default function SignupAccount() {
  const setProvider = useSignupStore((state) => state.setProvider);

  const onPressSocial = (provider: SocialProvider) => {
    // TODO: 소셜 회원가입(카카오·네이버·구글) SDK·API 연동
    setProvider(provider);
    router.push('/signup/terms');
  };

  return (
    <AuthScreenContainer
      footer={
        <>
          <SocialLoginButtons onPressProvider={onPressSocial} actionLabel="시작하기" />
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
