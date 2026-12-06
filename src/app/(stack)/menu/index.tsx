import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { IconName } from '@/components/common/ListRow';
import { toDateKey } from '@/lib/time';
import { colors } from '@/theme';

const WIDGETS: { label: string; icon: IconName; href: () => Href }[] = [
  { label: '일기 쓰기', icon: 'book-outline', href: () => ({ pathname: '/record/diary/[date]', params: { date: toDateKey(new Date()) } }) },
  { label: '수면 기록', icon: 'moon-outline', href: () => '/record/sleep' },
  { label: '운동 기록', icon: 'barbell-outline', href: () => '/record/exercise' },
  { label: '감정 기록', icon: 'happy-outline', href: () => '/record/emotion' },
  { label: '캘린더', icon: 'calendar-outline', href: () => '/record/calendar' },
  { label: '내 정보', icon: 'person-outline', href: () => '/mypage/profile' },
];

// 화면-04 메뉴 위젯 팝업 (S12, 기록-13). 루트 Stack 에서 transparentModal 로 홈 위에 뜬다
export default function MenuWidget() {
  const insets = useSafeAreaInsets();
  const [slide] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.timing(slide, { toValue: 0, duration: 250, useNativeDriver: true }).start();
  }, [slide]);

  // 팝업을 닫고 고른 화면으로 (뒤로 가면 홈으로 돌아오게 replace)
  const open = (href: Href) => router.replace(href);

  return (
    <View className="flex-1 justify-end">
      <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={() => router.back()} className="absolute inset-0 bg-black/45" />
      <Animated.View
        style={{ transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 400] }) }] }}
        className="rounded-t-sheet bg-surface px-4"
      >
        <View className="h-5 items-center justify-center">
          <View className="h-1 w-9 rounded-full bg-sheet-handle" />
        </View>
        <Text className="mb-4 mt-1 font-noto-bold text-20 text-ink" accessibilityRole="header">
          바로가기
        </Text>
        <View className="flex-row flex-wrap justify-between gap-y-3" style={{ paddingBottom: insets.bottom + 24 }}>
          {WIDGETS.map((w) => (
            <Pressable
              key={w.label}
              accessibilityRole="button"
              accessibilityLabel={w.label}
              onPress={() => open(w.href())}
              className="h-[100px] w-[31.5%] items-center justify-center gap-2.5 rounded-card border border-line bg-surface active:opacity-70"
            >
              <View className="h-11 w-11 items-center justify-center rounded-full bg-soft-blue">
                <Ionicons name={w.icon} size={22} color={colors.primary} />
              </View>
              <Text className="font-noto-medium text-14 text-ink">{w.label}</Text>
            </Pressable>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}
