import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import AuthLogo from '@/components/auth/AuthLogo';
import AuthScreenContainer from '@/components/auth/AuthScreenContainer';
import SocialLoginButtons, { type SocialProvider } from '@/components/auth/SocialLoginButtons';
import CharacterFigure from '@/components/character/CharacterFigure';
import { useSocialLogin } from '@/hooks/useSocialLogin';
import { colors } from '@/theme';

/** 로그인 화면 마음이: 새싹(1레벨) + 웃는 눈(표정 id 2) */
const LOGIN_CHARACTER = { level: 1, expressionId: 2 } as const;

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
        // 버튼 묶음을 바닥에서 조금 띄워 화면 가운데 쪽으로 모은다
        <View className="mb-6">
          {error && <Text className="mb-3 text-center font-noto text-14 text-ink-sub">{error}</Text>}
          <SocialLoginButtons onPressProvider={onPressSocial} disabled={isPending} />
        </View>
      }
    >
      {/* 로고·문구를 조금 내려 화면 가운데 쪽으로 모은다 */}
      <View className="mt-7 h-14 items-center justify-center">
        <AuthLogo />
      </View>

      <Text className="mt-8 text-center font-noto-bold text-22 text-ink" accessibilityRole="header">
        병원 밖에서도,{'\n'}
        <Text className="text-primary">마음이가 곁에</Text> 있을게요
      </Text>

      {/* pb-9: 마음이를 가운데보다 조금 위로 올린다 */}
      <View className="flex-1 items-center justify-center pb-9">
        <View className="items-center">
          {/* 장식: 반짝이·하트 */}
          <View className="absolute -left-16 top-5">
            <Ionicons name="sparkles-outline" size={24} color={colors['dot-off']} />
          </View>
          <View className="absolute -right-12 top-16">
            <Ionicons name="heart" size={22} color={colors.done} />
          </View>
          {/* 발밑 원판: 마음이 뒤에 깔리도록 먼저 렌더링 */}
          <View className="absolute -bottom-5 h-10 w-[210px] rounded-full border-b-2 border-dot-off bg-mascot-floor/60" />
          {/* 높이 150 = 캐릭터 원본(480 캔버스)이 3배 화면에서 1:1 로 보이는 크기 → 가장 선명 */}
          <CharacterFigure {...LOGIN_CHARACTER} className="h-[150px] w-[102px]" accessibilityLabel="마음이 캐릭터" />
        </View>
      </View>
    </AuthScreenContainer>
  );
}
