import { router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Emoji, { type EmojiName } from '@/components/common/Emoji';
import { goBack, todayEmotionHref } from '@/lib/navigation';
import { toDateKey } from '@/lib/time';

const WIDGETS: { label: string; icon: EmojiName; href: () => Href }[] = [
  { label: '일기 쓰기', icon: 'notebook_with_decorative_cover', href: () => ({ pathname: '/record/diary/[date]', params: { date: toDateKey(new Date()) } }) },
  { label: '수면 기록', icon: 'crescent_moon', href: () => '/record/sleep' },
  // 운동 기록(화면-11)은 백엔드 API 가 없어 숨김
  { label: '마음 기록', icon: 'slightly_smiling_face', href: todayEmotionHref },
  { label: '캘린더', icon: 'spiral_calendar', href: () => '/record/calendar' },
  { label: '내 정보', icon: 'bust_in_silhouette', href: () => '/mypage/profile' },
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
      <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={() => goBack()} className="absolute inset-0 bg-black/45" />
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
        {/* 3칸 격자: 칸 너비는 정확히 1/3, 칸 사이 간격은 칸 안쪽 여백(px-1.5)으로 만든다.
            비율 간격(gap-x-[%])은 기기에 따라 0으로 처리돼 칸이 왼쪽으로 몰려서 쓰지 않는다 */}
        <View className="-mx-1.5 flex-row flex-wrap" style={{ paddingBottom: insets.bottom + 12 }}>
          {WIDGETS.map((w) => (
            <View key={w.label} className="w-1/3 px-1.5 pb-3">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={w.label}
                onPress={() => open(w.href())}
                className="h-[100px] items-center justify-center gap-2.5 rounded-card border border-line bg-surface active:opacity-70"
              >
                <View className="h-11 w-11 items-center justify-center">
                  <Emoji name={w.icon} size={34} />
                </View>
                <Text className="font-noto-medium text-14 text-ink">{w.label}</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}
