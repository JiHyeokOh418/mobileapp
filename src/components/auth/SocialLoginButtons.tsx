import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { colors } from '@/theme';

export type SocialProvider = 'kakao' | 'naver' | 'google';

interface SocialLoginButtonsProps {
  onPressProvider: (provider: SocialProvider) => void;
}

/** "소셜 로그인" 구분선 + 카카오·네이버·구글 원형 버튼(44×44) */
export default function SocialLoginButtons({ onPressProvider }: SocialLoginButtonsProps) {
  return (
    <View>
      <View className="h-6 flex-row items-center gap-4">
        <View className="h-px flex-1 bg-input-line" />
        <Text className="font-noto text-12 text-ink-hint">소셜 로그인</Text>
        <View className="h-px flex-1 bg-input-line" />
      </View>

      <View className="mt-3 flex-row justify-center gap-5">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="카카오로 로그인"
          onPress={() => onPressProvider('kakao')}
          className="h-11 w-11 items-center justify-center rounded-full bg-kakao active:opacity-80"
        >
          <Ionicons name="chatbubble" size={20} color={colors['kakao-ink']} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="네이버로 로그인"
          onPress={() => onPressProvider('naver')}
          className="h-11 w-11 items-center justify-center rounded-full bg-naver active:opacity-80"
        >
          <Text className="font-noto-bold text-18 text-on-primary">N</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="구글로 로그인"
          onPress={() => onPressProvider('google')}
          className="h-11 w-11 items-center justify-center rounded-full active:opacity-80"
        >
          <Ionicons name="logo-google" size={32} color={colors.google} />
        </Pressable>
      </View>
    </View>
  );
}
