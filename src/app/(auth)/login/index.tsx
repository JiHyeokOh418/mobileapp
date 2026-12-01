import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import AuthLogo from '@/components/auth/AuthLogo';
import AuthPrimaryButton from '@/components/auth/AuthPrimaryButton';
import AuthScreenContainer from '@/components/auth/AuthScreenContainer';
import MascotImage from '@/components/auth/MascotImage';
import SocialLoginButtons, { type SocialProvider } from '@/components/auth/SocialLoginButtons';
import { MASCOT_SOURCE } from '@/mocks/auth';
import { colors } from '@/theme';

// 화면-02 로그인(소셜)
export default function Login() {
  const onPressLogin = () => {
    // TODO: 이메일 로그인 화면/API 연결 (시안 없음). 지금은 홈으로 이동
    router.replace('/home');
  };

  const onPressSocial = (provider: SocialProvider) => {
    // TODO: 소셜 로그인(카카오·네이버·구글) 연동
    console.log('social login', provider);
  };

  return (
    <AuthScreenContainer
      className="bg-auth-bg"
      footer={
        <>
          <AuthPrimaryButton label="로그인" onPress={onPressLogin} />
          <View className="h-6" />
          <SocialLoginButtons onPressProvider={onPressSocial} />
          <View className="mt-3 h-11 flex-row items-center justify-center gap-2">
            <Text className="font-noto text-15 text-ink-sub">아직 회원이 아니신가요?</Text>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="회원가입"
              onPress={() => router.push('/signup/account')}
              hitSlop={8}
            >
              <Text className="font-noto-bold text-15 text-ink underline">회원가입</Text>
            </Pressable>
          </View>
        </>
      }
    >
      <View className="h-14 items-center justify-center">
        <AuthLogo />
      </View>

      <Text className="mt-8 text-center font-noto-bold text-22 text-ink" accessibilityRole="header">
        병원 밖에서도,{'\n'}
        <Text className="text-primary">마음이가 곁에</Text> 있을게요
      </Text>

      <View className="flex-1 items-center justify-center">
        <View className="items-center">
          {/* 장식: 반짝이·하트 */}
          <View className="absolute -left-16 top-6">
            <Ionicons name="sparkles-outline" size={24} color={colors['dot-off']} />
          </View>
          <View className="absolute -right-12 top-20">
            <Ionicons name="heart" size={22} color={colors.done} />
          </View>
          {/* 발밑 원판: 마음이 뒤에 깔리도록 먼저 렌더링 */}
          <View className="absolute -bottom-6 h-12 w-[260px] rounded-full border-b-2 border-dot-off bg-mascot-floor/60" />
          <MascotImage source={MASCOT_SOURCE} sizeClassName="h-[190px] w-[150px]" withFloor={false} />
        </View>
      </View>
    </AuthScreenContainer>
  );
}
