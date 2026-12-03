import type { ReactNode } from 'react';
import { Animated, View, type LayoutChangeEvent } from 'react-native';

import { cn } from '@/lib/utils';

interface CareSheetProps {
  /** 시트를 아래로 내리는 값 (useRoomSheet 의 sheetTranslateY, 네이티브 드라이버) */
  translateY: Animated.AnimatedInterpolation<number>;
  /** 높이를 재기 전에는 숨긴다 (닫힘 위치를 모르는 첫 프레임 깜빡임 방지) */
  visible: boolean;
  /** 시트 내용 전체 높이 측정용 */
  onContentLayout: (event: LayoutChangeEvent) => void;
  children: ReactNode;
}

/**
 * 마이룸 하단 흰 시트. 탭바 바로 위에 붙는다.
 * 내용(가방 패널 포함)을 모두 그린 높이로 두고, 닫혀 있을 때는 아래로 내려서 닫힘 높이만큼만 보이게 한다.
 * 화면 밖으로 내려간 부분은 FullBleedContainer 의 overflow-hidden 으로 잘린다.
 */
export default function CareSheet({ translateY, visible, onContentLayout, children }: CareSheetProps) {
  return (
    <Animated.View
      className={cn(
        'absolute inset-x-0 bottom-0 rounded-t-sheet bg-surface ios:shadow-sheet android:elevation-sheet',
        !visible && 'opacity-0',
      )}
      // translateY 는 애니메이션 값이라 className 으로 줄 수 없음
      style={{ transform: [{ translateY }] }}
    >
      <View className="px-4 pb-4" onLayout={onContentLayout}>
        {/* 핸들 (20dp 영역) */}
        <View className="h-5 items-center justify-center">
          <View className="h-1 w-9 rounded-full bg-sheet-handle" />
        </View>
        {children}
      </View>
    </Animated.View>
  );
}
