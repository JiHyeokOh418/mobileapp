import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Emoji, { type EmojiName } from '@/components/common/Emoji';
import { cn } from '@/lib/utils';
import useTabBarStore from '@/stores/useTabBarStore';
import { layout } from '@/theme';

/** 켜진 탭은 컬러 3D 아이콘, 꺼진 탭은 회색 버전(*_off) */
type TabIcon = { on: EmojiName; off: EmojiName };

interface TabConfig {
  label: string;
  icon: TabIcon;
}

/** Footer 에 노출할 탭 (route name → 표시 정보). 여기 없는 route 는 탭바에 표시하지 않는다. */
const TABS: Record<string, TabConfig> = {
  home: { label: '홈', icon: { on: 'house', off: 'house_off' } },
  counsel: { label: '대화', icon: { on: 'speech_balloon_blue', off: 'speech_balloon_blue_off' } },
  record: { label: '기록', icon: { on: 'spiral_calendar', off: 'spiral_calendar_off' } },
  my: { label: '마이룸', icon: { on: 'couch_and_lamp', off: 'couch_and_lamp_off' } },
};

/**
 * 탭바를 숨기는 탭 (방 전체를 꽉 채워 보여 준다).
 * 화면 아래 손잡이(RoomTabBarHandle)를 누르면 탭바가 올라오고, 가만히 두면 잠시 뒤 다시 내려간다 (iOS 동영상·지도 앱처럼).
 */
const IMMERSIVE_ROUTES = new Set(['my']);
/** 꺼낸 탭바가 다시 숨기까지 기다리는 시간 */
const AUTO_HIDE_MS = 4000;
const SLIDE_MS = 220;

/** 지금 있는 탭은 아이콘을 크게 */
const ICON_SIZE = 24;
const ICON_SIZE_ACTIVE = 30;

/** 공통 Footer 탭바: 높이 56 + 하단 인셋 */
export default function BottomTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  // 탭바 버튼이 없는 탭(마이페이지)에 있을 때는 어느 탭도 활성으로 보이지 않는다
  const activeName = state.routes[state.index]?.name;
  const height = layout.tabBarHeight + insets.bottom;

  // 숨김 탭: 화면 위에 겹쳐 두고 아래로 내려 숨긴다. 꺼냈으면 잠시 뒤 다시 숨긴다
  const immersive = IMMERSIVE_ROUTES.has(activeName);
  const revealed = useTabBarStore((s) => s.revealed);
  const conceal = useTabBarStore((s) => s.conceal);
  const hidden = immersive && !revealed;
  const reduceMotion = useReducedMotion();
  const [slide] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(slide, { toValue: hidden ? height : 0, duration: reduceMotion ? 0 : SLIDE_MS, useNativeDriver: true }).start();
  }, [slide, hidden, height, reduceMotion]);

  useEffect(() => {
    if (!immersive || !revealed) return;
    const timer = setTimeout(conceal, AUTO_HIDE_MS);
    return () => clearTimeout(timer);
  }, [immersive, revealed, conceal]);

  // 탭을 옮기면 꺼낸 상태를 접어서, 숨김 탭에 다시 오면 숨은 채로 시작한다
  useEffect(() => {
    conceal();
  }, [activeName, conceal]);

  return (
    <Animated.View
      accessibilityRole="tablist"
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
      pointerEvents={hidden ? 'none' : 'auto'}
      className={cn('flex-row border-t border-line bg-surface', immersive && 'absolute inset-x-0 bottom-0')}
      // 하단 인셋은 기기마다 달라 className 으로 줄 수 없음, translateY 는 애니메이션 값
      style={{ height, paddingBottom: insets.bottom, transform: [{ translateY: slide }] }}
    >
      {state.routes.map((route, index) => {
        const config = TABS[route.name];
        if (!config) return null;

        const focused = route.name === activeName;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (index !== state.index && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={`${config.label} 탭`}
            accessibilityState={{ selected: focused }}
            onPress={onPress}
            className="h-14 flex-1 items-center justify-center gap-0.5"
          >
            <View className={cn('h-8 w-14 items-center justify-center rounded-full', focused && 'bg-soft-blue')}>
              <Emoji name={focused ? config.icon.on : config.icon.off} size={focused ? ICON_SIZE_ACTIVE : ICON_SIZE} />
            </View>
            <Text
              className={cn(
                'text-11',
                focused ? 'font-noto-bold text-tab-active' : 'font-noto-medium text-tab-inactive',
              )}
            >
              {config.label}
            </Text>
          </Pressable>
        );
      })}
    </Animated.View>
  );
}
