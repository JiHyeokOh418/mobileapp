import { Pressable, Text, View } from 'react-native';

import { onboardingFeatures } from '@/constants/auth';

interface OnboardingFeaturesProps {
  onPressSkip: () => void;
}

/** 온보딩 2쪽: 건너뛰기 칩 / "마음브릿지가 해 주는 일" / 기능 카드 3개 */
export default function OnboardingFeatures({ onPressSkip }: OnboardingFeaturesProps) {
  return (
    <View className="flex-1">
      <View className="mt-11 items-center">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="건너뛰기"
          onPress={onPressSkip}
          className="h-6 justify-center rounded-full bg-soft-blue px-3 active:opacity-70"
        >
          <Text className="font-noto-medium text-12 text-ink-sub">건너뛰기</Text>
        </Pressable>
      </View>

      <Text className="mt-10 text-center font-noto-bold text-22 text-ink" accessibilityRole="header">
        마음브릿지가 해 주는 일
      </Text>

      <View className="mt-12 gap-5">
        {onboardingFeatures.map((feature) => (
          <View
            key={feature.id}
            className="h-[72px] flex-row items-center rounded-card-lg border border-line bg-surface px-6"
            accessible
            accessibilityLabel={`${feature.title}, ${feature.description}`}
          >
            <Text className="w-8 text-center text-[26px] leading-[32px]">{feature.emoji}</Text>
            <View className="ml-4 flex-1">
              <Text className="font-noto-bold text-16 text-ink">{feature.title}</Text>
              <Text className="font-noto text-13 text-ink-hint" numberOfLines={1}>
                {feature.description}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
