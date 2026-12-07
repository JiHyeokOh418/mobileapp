import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiError } from '@/apis/client';
import { PrimaryButton } from '@/components/common/Buttons';
import { CheckCircle } from '@/components/common/Chip';
import { isAlreadyChosen, useRegisterDoctor } from '@/hooks/useCareRequest';
import { cn } from '@/lib/utils';

const OPTIONS = [
  { value: 'register', title: '담당 선생님으로 등록할게요', desc: '다음에는 바로 진료를 요청할 수 있고, 선생님이 내 마음 기록을 함께 볼 수 있어요' },
  { value: 'once', title: '이번만 진료받을게요', desc: '담당으로 등록하지 않아요' },
] as const;
type Choice = (typeof OPTIONS)[number]['value'];

function errorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 409) return '진료가 끝난 뒤에 고를 수 있어요';
  if (error instanceof ApiError && error.status === 403) return '선생님과 기록을 나누는 동의가 아직 없어요. 동의 후 다시 골라 주세요';
  return '잠시 저장하지 못했어요. 조금 뒤에 다시 시도해 주세요';
}

/**
 * 화면-28 진료 후 선택 (S10) — 뒤 화면 위에 뜨는 바텀시트 (care/_layout 에서 transparentModal)
 * id = 예약(appointment) id. params.doctor·hospital 이 오면 부제로 보여 준다.
 * 홈이 보이거나 앱이 다시 열릴 때 usePendingFollowup 이 선택이 남은 예약으로 띄운다.
 */
export default function AfterVisit() {
  const insets = useSafeAreaInsets();
  const { id, doctor, hospital } = useLocalSearchParams<{ id: string; doctor?: string; hospital?: string }>();
  const register = useRegisterDoctor();
  const [choice, setChoice] = useState<Choice>('register');
  const [slide] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.timing(slide, { toValue: 0, duration: 250, useNativeDriver: true }).start();
  }, [slide]);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const submit = () =>
    register.mutate(
      { appointmentId: Number(id), choice },
      {
        onSuccess: () => (choice === 'register' ? router.replace('/my-doctor') : close()),
        // 이미 고른 예약이면 조용히 닫는다
        onError: (error) => {
          if (isAlreadyChosen(error)) close();
        },
      },
    );

  const subtitle = [doctor, hospital].filter(Boolean).join(' · ');

  return (
    <View className="flex-1 justify-end">
      <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={close} className="absolute inset-0 bg-black/45" />
      <Animated.View
        style={{ transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 500] }) }], paddingBottom: insets.bottom + 16 }}
        className="rounded-t-sheet bg-surface px-4"
      >
        <View className="h-5 items-center justify-center">
          <View className="h-1 w-9 rounded-full bg-sheet-handle" />
        </View>
        <Text className="mt-1 font-noto-bold text-20 text-ink" accessibilityRole="header">
          오늘 진료는 어떠셨어요?
        </Text>
        {subtitle ? <Text className="mt-1 font-noto text-13 text-ink-sub">{subtitle}</Text> : null}

        <View className="mt-4 gap-2.5" accessibilityRole="radiogroup">
          {OPTIONS.map((o) => {
            const selected = choice === o.value;
            return (
              <Pressable
                key={o.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${o.title}, ${o.desc}`}
                onPress={() => setChoice(o.value)}
                className={cn(
                  'flex-row gap-3 rounded-card bg-surface p-4 active:opacity-80',
                  selected ? 'border-2 border-primary bg-selected' : 'border border-line',
                )}
              >
                <CheckCircle checked={selected} />
                <View className="flex-1">
                  <Text className="font-noto-bold text-15 text-ink">{o.title}</Text>
                  <Text className="mt-1 font-noto text-13 text-ink-sub">{o.desc}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {register.isError && !isAlreadyChosen(register.error) ? <Text className="mt-3 font-noto text-13 text-danger">{errorMessage(register.error)}</Text> : null}
        <PrimaryButton label="선택 완료" onPress={submit} loading={register.isPending} className="mt-4" />
        <Text className="mt-3 text-center font-noto text-12 text-ink-muted">나중에 내 담당 의사 화면에서 바꿀 수 있어요</Text>
      </Animated.View>
    </View>
  );
}
