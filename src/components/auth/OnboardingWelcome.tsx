import { Pressable, Text, View } from 'react-native';

import AuthLogo from '@/components/auth/AuthLogo';
import MascotImage from '@/components/auth/MascotImage';
import { MASCOT_SOURCE } from '@/constants/auth';

interface OnboardingWelcomeProps {
  onPressSkip: () => void;
}

/** 온보딩 1쪽: 로고 + 건너뛰기 / 마음이 / 소개 문구 */
export default function OnboardingWelcome({ onPressSkip }: OnboardingWelcomeProps) {
  return (
    <View className="flex-1">
      <View className="h-14 items-center justify-center">
        <AuthLogo />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="건너뛰기"
          onPress={onPressSkip}
          hitSlop={8}
          className="absolute right-2"
        >
          <Text className="font-noto-medium text-14 text-ink">건너뛰기</Text>
        </Pressable>
      </View>

      <View className="flex-1 items-center justify-center">
        <MascotImage source={MASCOT_SOURCE} sizeClassName="h-[180px] w-[160px]" />
      </View>

      <View className="mb-20 px-7">
        <Text className="font-noto-bold text-22 text-ink">
          병원 밖에서도{'\n'}마음브릿지가 곁에 있을게요
        </Text>
        <Text className="mt-3 font-noto text-15 text-chevron">
          항상 함께 있어줄{'\n'}마음이를 키워주며 함께 시작해요
        </Text>
      </View>
    </View>
  );
}
