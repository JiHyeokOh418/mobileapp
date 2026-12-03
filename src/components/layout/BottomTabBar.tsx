import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

type TabIcon =
  | { family: 'ionicons'; name: ComponentProps<typeof Ionicons>['name']; activeName?: ComponentProps<typeof Ionicons>['name'] }
  | {
      family: 'material-community';
      name: ComponentProps<typeof MaterialCommunityIcons>['name'];
      activeName?: ComponentProps<typeof MaterialCommunityIcons>['name'];
    };

interface TabConfig {
  label: string;
  icon: TabIcon;
}

/** Footer 에 노출할 탭 (route name → 표시 정보). 여기 없는 route 는 탭바에 표시하지 않는다. */
const TABS: Record<string, TabConfig> = {
  home: { label: '홈', icon: { family: 'ionicons', name: 'home-outline', activeName: 'home' } },
  counsel: { label: '대화', icon: { family: 'ionicons', name: 'chatbubble-outline' } },
  record: { label: '기록', icon: { family: 'ionicons', name: 'calendar-outline' } },
  my: { label: '마이룸', icon: { family: 'material-community', name: 'sofa-outline' } },
};

/** 탭바 버튼이 없는 탭(TABS 에 없음)에 있을 때 대신 활성으로 보일 탭 */
const ACTIVE_TAB_ALIAS: Record<string, string> = {
  mypage: 'my',
};

const ICON_SIZE = 22;

function TabIconView({ icon, color, focused }: { icon: TabIcon; color: string; focused: boolean }) {
  const name = focused && icon.activeName ? icon.activeName : icon.name;
  if (icon.family === 'material-community') {
    return <MaterialCommunityIcons name={name as ComponentProps<typeof MaterialCommunityIcons>['name']} size={ICON_SIZE} color={color} />;
  }
  return <Ionicons name={name as ComponentProps<typeof Ionicons>['name']} size={ICON_SIZE} color={color} />;
}

/** 공통 Footer 탭바: 높이 56 + 하단 인셋 */
export default function BottomTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const currentName = state.routes[state.index]?.name;
  const activeName = (currentName && ACTIVE_TAB_ALIAS[currentName]) ?? currentName;

  return (
    <View
      accessibilityRole="tablist"
      className="flex-row border-t border-line bg-surface ios:shadow-tabbar android:elevation-tabbar"
      // 하단 인셋은 기기마다 달라 className 으로 줄 수 없음
      style={{ height: layout.tabBarHeight + insets.bottom, paddingBottom: insets.bottom }}
    >
      {state.routes.map((route, index) => {
        const config = TABS[route.name];
        if (!config) return null;

        const focused = route.name === activeName;
        const iconColor = focused ? colors['tab-active'] : colors['tab-inactive'];

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          // 별칭으로 활성 표시만 된 경우(예: 마이페이지에서 마이룸 탭)에는 실제로 이동한다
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
            <View className={cn('h-7 w-14 items-center justify-center rounded-full', focused && 'bg-soft-blue')}>
              <TabIconView icon={config.icon} color={iconColor} focused={focused} />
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
