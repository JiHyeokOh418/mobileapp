import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface SignupHeaderProps {
  /** 현재 단계 (1부터) */
  step: number;
  totalSteps: number;
  onPressBack: () => void;
}

/** 회원가입 상단 줄 (높이 64): 뒤로가기 + 단계 진행 바 + "1/3" */
export default function SignupHeader({ step, totalSteps, onPressBack }: SignupHeaderProps) {
  return (
    <View className="h-16 flex-row items-center gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="뒤로가기"
        onPress={onPressBack}
        className="h-9 w-9 items-center justify-center rounded-full bg-soft-blue active:opacity-70"
      >
        <Ionicons name="chevron-back" size={20} color={colors.ink} />
      </Pressable>

      <View className="flex-1 flex-row gap-1.5" accessibilityLabel={`${totalSteps}단계 중 ${step}단계`}>
        {Array.from({ length: totalSteps }, (_, index) => (
          <View
            key={index}
            className={cn('h-[3px] flex-1 rounded-full', index < step ? 'bg-primary' : 'bg-line-blue')}
          />
        ))}
      </View>

      <Text className="font-noto text-13 text-chevron">
        {step}/{totalSteps}
      </Text>
    </View>
  );
}
