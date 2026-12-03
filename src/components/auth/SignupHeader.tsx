import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

/** 가입 단계 수: 약관 동의 → 마음이 이름 (임시. 피그마가 정해지면 다시 맞춘다) */
export const SIGNUP_TOTAL_STEPS = 2;

interface SignupHeaderProps {
  /** 현재 단계 (1부터). step·totalSteps 를 넘기지 않으면 단계 표시를 숨긴다 (약관 다시 동의 등) */
  step?: number;
  totalSteps?: number;
  onPressBack: () => void;
}

/** 회원가입 상단 줄 (높이 64): 뒤로가기 + 단계 진행 바 + "1/2" */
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

      {step !== undefined && totalSteps !== undefined ? (
        <>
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
        </>
      ) : (
        <View className="flex-1" />
      )}
    </View>
  );
}
