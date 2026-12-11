import { useSegments } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Emoji, { type EmojiName } from '@/components/common/Emoji';
import { useTabTransition, type TransitionRequest } from '@/components/layout/transition/TabTransitionProvider';
import { cn } from '@/lib/utils';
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

/** 탭바를 그리지 않는 탭: 마이룸은 방을 화면 끝까지 꽉 채우고, 위쪽 뒤로 가기 버튼으로 나간다 */
const HIDDEN_ROUTES = new Set(['my']);

/** 지금 있는 탭은 아이콘을 크게 */
const ICON_SIZE = 24;
const ICON_SIZE_ACTIVE = 30;

/** 마이룸 탭 (들어갈 때 검게 → 걸어 들어가기) */
const ROOM_ROUTE = 'my';

/**
 * 탭 이동 연출 종류·방향.
 * 마이룸으로 가면 toRoom, 마이룸에서 나오면 fromRoom, 나머지는 구름.
 * 구름은 오른쪽 탭으로 가면 우→좌(카메라가 오른쪽으로 가는 느낌), 왼쪽 탭이면 좌→우
 */
function getTabTransition(
  fromName: string,
  fromIndex: number,
  toName: string,
  toIndex: number,
): Pick<TransitionRequest, 'kind' | 'direction'> {
  if (toName === ROOM_ROUTE) return { kind: 'toRoom', direction: 'ltr' };
  if (fromName === ROOM_ROUTE) return { kind: 'fromRoom', direction: 'ltr' };
  return { kind: 'cloud', direction: toIndex > fromIndex ? 'rtl' : 'ltr' };
}

/**
 * 공통 Footer 탭바: 높이 56 + 하단 인셋.
 * 탭 안 2뎁스 화면(기록 탭 캘린더·마음 일기, 마이페이지 캘린더·마음 일기·내 정보)에서는 숨긴다.
 * 각 탭의 첫 화면(index)과 마이페이지 첫 화면에서는 보인다
 */
export default function BottomTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { startTransition } = useTabTransition();
  // 탭바 버튼이 없는 탭(마이페이지)에 있을 때는 어느 탭도 활성으로 보이지 않는다
  const activeName = state.routes[state.index]?.name;
  // 지금 화면 경로 (그룹 포함). 예: ['(tabs)', 'record'] = 기록 메뉴, ['(tabs)', 'record', 'calendar'] = 2뎁스.
  // 탭 위에 (stack) 화면이 떠 있을 때는 '(stack)' 으로 시작해서 여기 걸리지 않는다 (가려진 탭바는 그대로)
  // (index 화면은 경로에 나오지 않는다)
  const segments: string[] = useSegments();
  const isNestedScreen = segments[0] === '(tabs)' && segments[1] === activeName && segments.length > 2;
  if (HIDDEN_ROUTES.has(activeName) || isNestedScreen) return null;

  return (
    <View
      accessibilityRole="tablist"
      className="flex-row border-t border-line bg-surface"
      // 하단 인셋은 기기마다 달라 className 으로 줄 수 없음
      style={{ height: layout.tabBarHeight + insets.bottom, paddingBottom: insets.bottom }}
    >
      {state.routes.map((route, index) => {
        const config = TABS[route.name];
        if (!config) return null;

        const focused = route.name === activeName;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (index !== state.index && !event.defaultPrevented) {
            // 바로 이동하지 않고 연출이 화면을 다 덮은 순간에 이동한다
            startTransition({
              ...getTabTransition(activeName ?? '', state.index, route.name, index),
              navigate: () => navigateToTab(route.key),
            });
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
    </View>
  );
}
