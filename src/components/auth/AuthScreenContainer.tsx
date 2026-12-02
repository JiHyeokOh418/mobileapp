import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cn } from '@/lib/utils';

interface AuthScreenContainerProps {
  children: ReactNode;
  /** 하단 고정 영역 (페이지 점, CTA 버튼, 로그인 링크 등) */
  footer?: ReactNode;
  /** 배경 className (기본 bg-surface) */
  className?: string;
  /** 본문 영역에 추가할 className (기본 좌우 16) */
  contentClassName?: string;
}

/**
 * 인증·온보딩 화면 공통 프레임 (탭바 없음).
 * 상태바·홈 인디케이터 인셋을 모두 처리하고, footer 는 화면 하단에 고정한다.
 */
export default function AuthScreenContainer({ children, footer, className, contentClassName }: AuthScreenContainerProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className={cn('flex-1 bg-surface', className)}
      // 상태바·홈 인디케이터 인셋은 기기마다 달라 className 으로 줄 수 없음
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 12 }}
    >
      <View className={cn('flex-1 px-4', contentClassName)}>{children}</View>
      {footer && <View className="px-4">{footer}</View>}
    </View>
  );
}
