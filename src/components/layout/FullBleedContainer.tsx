import type { ReactNode } from 'react';
import { View } from 'react-native';

interface FullBleedContainerProps {
  children: ReactNode;
}

/**
 * 상태바 영역까지 배경이 꽉 차는 화면용 프레임 (예: 마이룸).
 * ScreenContainer 와 달리 스크롤·상단 인셋 패딩이 없고, 자식은 absolute 레이어로 쌓는다.
 * 하단 Footer 탭바는 (tabs)/_layout.tsx 에서 렌더링되므로 이 영역은 탭바 바로 위에서 끝난다.
 * (탭바를 그리지 않는 탭(마이룸)에서는 화면 맨 아래까지 이어진다)
 */
export default function FullBleedContainer({ children }: FullBleedContainerProps) {
  return <View className="flex-1 overflow-hidden bg-app">{children}</View>;
}
