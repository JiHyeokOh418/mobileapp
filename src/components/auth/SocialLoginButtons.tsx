import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

export type SocialProvider = 'kakao' | 'naver' | 'google';

interface SocialButtonStyle {
  /** "카카오로" 처럼 버튼 문구 앞부분 (뒤에 actionLabel 이 붙는다) */
  label: string;
  /** 버튼 배경·보더 className */
  buttonClassName: string;
  /** 글자색 className */
  textClassName: string;
  icon: ReactNode;
}

const SOCIAL_BUTTONS: Record<SocialProvider, SocialButtonStyle> = {
  kakao: {
    label: '카카오로',
    buttonClassName: 'bg-kakao',
    textClassName: 'text-kakao-ink',
    icon: <Ionicons name="chatbubble" size={20} color={colors['kakao-ink']} />,
  },
  naver: {
    label: '네이버로',
    buttonClassName: 'bg-naver',
    textClassName: 'text-on-primary',
    icon: <Text className="font-noto-bold text-18 text-on-primary">N</Text>,
  },
  google: {
    label: '구글로',
    buttonClassName: 'border border-input-line bg-surface',
    textClassName: 'text-ink',
    icon: <Ionicons name="logo-google" size={20} color={colors.google} />,
  },
};

const PROVIDERS: SocialProvider[] = ['kakao', 'naver', 'google'];

interface SocialLoginButtonsProps {
  onPressProvider: (provider: SocialProvider) => void;
  /** 버튼 문구 뒷부분 (로그인 화면 '로그인', 회원가입 화면 '시작하기') */
  actionLabel?: string;
  /** true 면 모든 버튼을 막는다 (로그인 진행 중 중복 클릭 방지) */
  disabled?: boolean;
}

/** 카카오·네이버·구글 소셜 바 버튼 (높이 52, 세로 3줄) */
export default function SocialLoginButtons({
  onPressProvider,
  actionLabel = '로그인',
  disabled = false,
}: SocialLoginButtonsProps) {
  return (
    <View className="gap-2.5">
      {PROVIDERS.map((provider) => {
        const button = SOCIAL_BUTTONS[provider];
        const label = `${button.label} ${actionLabel}`;

        return (
          <Pressable
            key={provider}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={() => onPressProvider(provider)}
            className={cn(
              'h-[52px] flex-row items-center rounded-card px-5 active:opacity-80',
              button.buttonClassName,
              disabled && 'opacity-40',
            )}
          >
            {/* 아이콘은 왼쪽에 고정하고 글자는 버튼 가운데 정렬 */}
            <View className="w-6 items-center">{button.icon}</View>
            <Text className={cn('flex-1 text-center font-noto-bold text-16', button.textClassName)}>
              {label}
            </Text>
            <View className="w-6" />
          </Pressable>
        );
      })}
    </View>
  );
}
