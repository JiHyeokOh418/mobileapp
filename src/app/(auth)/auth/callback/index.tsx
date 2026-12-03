import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import AuthScreenContainer from '@/components/auth/AuthScreenContainer';
import { colors } from '@/theme';

// 소셜 로그인 딥링크 수신 (workspace://auth/callback?code=...)
// Android 는 로그인 브라우저가 이 딥링크로 앱을 다시 열어서 Expo Router 도 이 경로로 이동한다.
// 코드 교환·화면 이동은 로그인 화면의 useSocialLogin 이 처리하므로, 여기서는 이전 화면으로 돌아가기만 한다.
// (앱이 꺼져 있다가 딥링크로 열린 경우처럼 돌아갈 화면이 없으면 진입 분기(/)로 보낸다)
export default function AuthCallback() {
  useEffect(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, []);

  return (
    <AuthScreenContainer>
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={colors.primary} accessibilityLabel="로그인 중" />
      </View>
    </AuthScreenContainer>
  );
}
