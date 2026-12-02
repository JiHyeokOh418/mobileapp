import { View } from 'react-native';

import { cn } from '@/lib/utils';

interface IconSlotProps {
  /** 크기 클래스 (예: 'h-5 w-5') */
  className: string;
}

/**
 * 에셋이 들어올 아이콘 자리 표시 (코인·자물쇠·반짝이 등).
 * TODO: 아이콘 에셋이 들어오면 Image 로 교체
 */
export default function IconSlot({ className }: IconSlotProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={cn('rounded-full bg-placeholder', className)}
    />
  );
}
