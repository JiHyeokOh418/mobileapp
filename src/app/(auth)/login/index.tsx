import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import AuthLogo from '@/components/auth/AuthLogo';
import AuthScreenContainer from '@/components/auth/AuthScreenContainer';
import MascotImage from '@/components/auth/MascotImage';
import SocialLoginButtons, { type SocialProvider } from '@/components/auth/SocialLoginButtons';
import { useSocialLogin } from '@/hooks/useSocialLogin';
import { MASCOT_SOURCE } from '@/constants/auth';
import { colors } from '@/theme';

// 화면-02 로그인(소셜)
// 로그인은 소셜만 쓴다. 소셜 로그인 한 번으로 가입·로그인이 함께 된다
export default function Login() {
  const { login, isPending, error } = useSocialLogin();

  // 기존 회원이면 홈, 필수 동의 전(신규 회원)이면 약관 동의로 이동한다 (useSocialLogin 이 처리)
  const onPressSocial = (provider: SocialProvider) => {
    login(provider);
  };

  return (
    <AuthScreenContainer
      className="bg-auth-bg"
      footer={
        <>
          {error && <Text className="mb-3 text-center font-noto text-14 text-ink-sub">{error}</Text>}
          <SocialLoginButtons onPressProvider={onPressSocial} disabled={isPending} />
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
