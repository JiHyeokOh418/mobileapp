import type { ReactNode } from 'react';
import { Animated, View, type LayoutChangeEvent } from 'react-native';

interface CareSheetProps {
  /** 애니메이션되는 시트 높이 (useRoomSheet 의 sheetHeight) */
  height: Animated.Value;
  /** 시트 내용 높이 측정용 (열림 높이 계산) */
  onContentLayout: (event: LayoutChangeEvent) => void;
  children: ReactNode;
}

/**
 * 마이룸 하단 흰 시트. 탭바 바로 위에 붙고, height 애니메이션으로 열림/닫힘을 전환한다.
 * 내용은 자연 높이로 그려서 onLayout 으로 측정하고, 넘치는 부분은 잘라낸다.
 */
export default function CareSheet({ height, onContentLayout, children }: CareSheetProps) {
  return (
    <Animated.View
      className="absolute inset-x-0 bottom-0 rounded-t-sheet bg-surface ios:shadow-sheet android:elevation-sheet"
      style={{ height }}
    >
      <View className="flex-1 overflow-hidden rounded-t-sheet">
        <View className="px-4 pb-4" onLayout={onContentLayout}>
          {/* 핸들 (20dp 영역) */}
          <View className="h-5 items-center justify-center">
            <View className="h-1 w-9 rounded-full bg-sheet-handle" />
          </View>
          {children}
        </View>
      </View>
    </Animated.View>
  );
}
