import { Ionicons } from '@expo/vector-icons';
import { Fragment } from 'react';
import { Text, View } from 'react-native';

import MascotImage from '@/components/auth/MascotImage';
import { cn } from '@/lib/utils';
import { growthLevels, growthPromises, MASCOT_SOURCE } from '@/constants/auth';
import { colors } from '@/theme';

/** 온보딩 3쪽: "돌볼수록 예뻐져요" / 성장 단계별 마음이 / 약속 칩 */
export default function OnboardingGrowth() {
  const lastIndex = growthLevels.length - 1;

  return (
    <View className="flex-1">
      <Text className="mt-[108px] text-center font-noto-bold text-22 text-ink" accessibilityRole="header">
        돌볼수록 예뻐져요
      </Text>

      <View className="mt-12 flex-row items-start justify-between">
        {growthLevels.map((growth, index) => (
          <Fragment key={growth.level}>
            {index > 0 && (
              <View className="h-[76px] justify-center">
                <Ionicons name="chevron-forward" size={16} color={colors['dot-off']} />
              </View>
            )}
            <View className="w-[88px] items-center">
              <MascotImage
                source={MASCOT_SOURCE}
                sizeClassName="h-[68px] w-[60px]"
                accessibilityLabel={`${growth.label} 마음이`}
              />
              {/* 숫자 Lv 는 계정 레벨에만 쓰므로 성장 단계는 이름으로만 보여 준다 */}
              <Text
                className={cn('mt-2 font-noto-bold text-14', index === lastIndex ? 'text-primary' : 'text-ink')}
              >
                {growth.label}
              </Text>
            </View>
          </Fragment>
        ))}
      </View>

      <Text className="mt-9 text-center font-noto text-15 text-ink-hint">
        포인트를 모아 한땀한땀 가꿔주면{'\n'}점점 포근하고 반짝이는 친구가 돼요.
      </Text>

      <View className="mt-14 flex-row flex-wrap justify-center gap-2 px-10">
        {growthPromises.map((promise) => (
          <View key={promise} className="h-[26px] justify-center rounded-full bg-soft-blue px-3">
            <Text className="font-noto-medium text-13 text-primary">{promise}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
