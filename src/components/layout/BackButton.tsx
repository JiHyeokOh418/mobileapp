import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface BackButtonProps {
  onPress?: () => void;
  /**
   * default: 크림·흰 배경 화면 (흰 원 + 베이지 테두리)
   * glass: 하늘 장면 위 (반투명 흰 원)
   */
  tone?: 'default' | 'glass';
  /** close: 쓰다가 닫는 화면 (마음 일기 쓰기 등). 모양·자리는 같고 아이콘만 X */
  icon?: 'back' | 'close';
  accessibilityLabel?: string;
}

/**
 * 모든 화면 공통 뒤로가기 버튼: 44 원 + 남색 화살표 22.
 * 자리도 모든 화면에서 같게 둔다: 상태바 아래 14, 왼쪽 16
 * (상태바 인셋 + 12 에서 시작하는 높이 48 줄의 가운데 = ScreenContainer + TitleBar 와 같은 자리)
 */
export default function BackButton({ onPress, tone = 'default', icon = 'back', accessibilityLabel = icon === 'close' ? '닫기' : '뒤로가기' }: BackButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full border active:opacity-70',
        tone === 'glass' ? 'border-glass-line bg-chip' : 'border-line bg-surface',
      )}
    >
      <Ionicons name={icon === 'close' ? 'close' : 'chevron-back'} size={22} color={colors['home-sky-ink']} />
    </Pressable>
  );
}
