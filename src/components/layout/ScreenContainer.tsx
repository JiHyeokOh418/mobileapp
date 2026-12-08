import type { ReactNode, Ref } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cn } from '@/lib/utils';
import { layout } from '@/theme';

interface ScreenContainerProps {
  children: ReactNode;
  /** 스크롤 콘텐츠 영역에 추가할 className */
  contentClassName?: string;
  /** 바깥 배경 등 화면 프레임에 추가할 className (예: 흰 배경 화면은 'bg-surface') */
  className?: string;
  /** 화면 안에서 스크롤 위치를 옮겨야 할 때 (예: 캘린더에서 날짜를 누르면 하루 상세로 이동) */
  scrollRef?: Ref<ScrollViewInstance>;
}

/**
 * 모든 화면 공통 프레임.
 * 상태바 인셋 + 12 / 좌우 16 / 하단 16 여백과 공통 단색 배경(bg-app)을 적용한다.
 * 하단 Footer 탭바는 (tabs)/_layout.tsx 에서 한 번만 렌더링된다.
 */
export default function ScreenContainer({ children, contentClassName, className, scrollRef }: ScreenContainerProps) {
  const insets = useSafeAreaInsets();

  return (
    <View className={cn('flex-1 bg-app', className)}>
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerClassName={cn('grow px-4 pb-4', contentClassName)}
        // 상태바 인셋은 기기마다 달라 className 으로 줄 수 없음
        contentContainerStyle={{ paddingTop: insets.top + layout.screenPaddingTop }}
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        alwaysBounceVertical={false}
      >
        {children}
      </ScrollView>
    </View>
  );
}
