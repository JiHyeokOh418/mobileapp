import type { ComponentProps, ReactNode } from 'react';
import { Text, View } from 'react-native';

import BackButton from '@/components/layout/BackButton';
import RoundIconButton from '@/components/layout/RoundIconButton';

interface TitleBarAction {
  icon: ComponentProps<typeof RoundIconButton>['icon'];
  accessibilityLabel: string;
  onPress?: () => void;
}

interface TitleBarProps {
  title: string;
  onPressBack?: () => void;
  /** 오른쪽 원형 버튼 (없으면 렌더링하지 않음) */
  rightAction?: TitleBarAction;
  /** 원형 버튼 대신 오른쪽에 둘 요소 (예: 마이페이지 '수정' 글자 버튼). rightAction 이 있으면 무시 */
  right?: ReactNode;
}

/** 화면 상단 타이틀 줄 (높이 48, 스크롤 콘텐츠 안에 포함): 뒤로가기 + 제목(20sp bold) + 선택적 오른쪽 버튼 */
export default function TitleBar({ title, onPressBack, rightAction, right }: TitleBarProps) {
  return (
    <View className="h-12 flex-row items-center gap-3">
      <BackButton onPress={onPressBack} />
      <Text className="flex-1 font-noto-bold text-20 text-ink" accessibilityRole="header" numberOfLines={1}>
        {title}
      </Text>
      {rightAction ? (
        <RoundIconButton
          icon={rightAction.icon}
          accessibilityLabel={rightAction.accessibilityLabel}
          onPress={rightAction.onPress}
        />
      ) : (
        right
      )}
    </View>
  );
}
