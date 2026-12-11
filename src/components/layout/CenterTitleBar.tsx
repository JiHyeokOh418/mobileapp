import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';

import BackButton from '@/components/layout/BackButton';
import { colors } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface SideButton {
  icon: IconName;
  accessibilityLabel: string;
  onPress?: () => void;
}

interface CenterTitleBarProps {
  title: string;
  left?: SideButton;
  right?: SideButton;
}

function SideIcon({ button }: { button?: SideButton }) {
  if (!button) return <View className="h-11 w-11" />;
  // 뒤로가기는 모든 화면 공통 버튼으로 (모양·색·자리 통일)
  if (button.icon === 'chevron-back') return <BackButton onPress={button.onPress} accessibilityLabel={button.accessibilityLabel} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={button.accessibilityLabel}
      onPress={button.onPress}
      hitSlop={8}
      className="h-11 w-11 items-center justify-center active:opacity-60"
    >
      <Ionicons name={button.icon} size={28} color={colors.ink} />
    </Pressable>
  );
}

/** 가운데 제목(18 bold) + 좌우 버튼. 뒤로가기는 공통 BackButton, 그 밖의 아이콘(닫기 등)은 배경 없는 버튼. 03 내 정보 수정(뒤로), 12 마음 일기 쓰기(닫기) */
export default function CenterTitleBar({ title, left, right }: CenterTitleBarProps) {
  return (
    <View className="h-12 flex-row items-center">
      <SideIcon button={left} />
      <Text className="flex-1 text-center font-noto-bold text-18 text-ink" accessibilityRole="header" numberOfLines={1}>
        {title}
      </Text>
      <SideIcon button={right} />
    </View>
  );
}
