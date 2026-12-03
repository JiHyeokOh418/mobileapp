import { Switch } from 'react-native';

import { colors } from '@/theme';

interface ToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
}

/** 마이페이지 공통 토글 (켜짐 primary / 꺼짐 회색) */
export default function Toggle({ value, onValueChange, accessibilityLabel }: ToggleProps) {
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value }}
      trackColor={{ false: colors['toggle-off'], true: colors.primary }}
      thumbColor={colors.surface}
      ios_backgroundColor={colors['toggle-off']}
    />
  );
}
