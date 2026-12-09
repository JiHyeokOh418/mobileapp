import type { ReactNode } from 'react';
import { Animated, View, type LayoutChangeEvent } from 'react-native';

import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

const { sheetClosedHeight, careDockHeight } = layout.room;

/** 나무판 그라데이션·윗면 빛·그림자 (className 으로 줄 수 없어 RN 내장 backgroundImage / boxShadow 로 전달) */
const WOOD_STYLE = {
  backgroundImage: `linear-gradient(180deg, ${colors['room-wood-top']} 0%, ${colors['room-wood-bottom']} 100%)`,
  boxShadow: 'inset 0px 3px 0px rgba(255, 255, 255, 0.25), 0px -4px 12px rgba(60, 30, 10, 0.25)',
} as const;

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
 * 마이룸 하단 나무판. 탭바 바로 위에 붙는다.
 * 닫힘 높이(sheetClosedHeight)는 그대로 두고, 그 위쪽은 비워서(투명) 돌봄 타일·아이콘이 나무판 위로 걸쳐 올라올 자리로 쓴다.
 * → 방 바닥·가구 배치 위치(RoomStage, 가구 배치 화면)는 바뀌지 않는다.
 * 내용(가방 서랍 포함)을 모두 그린 높이로 두고, 닫혀 있을 때는 아래로 내려서 닫힘 높이만큼만 보이게 한다.
 * 화면 밖으로 내려간 부분은 FullBleedContainer 의 overflow-hidden 으로 잘린다.
 */
export default function CareSheet({ translateY, visible, onContentLayout, children }: CareSheetProps) {
  return (
    <Animated.View
      pointerEvents="box-none"
      className={cn('absolute inset-x-0 bottom-0', !visible && 'opacity-0')}
      // translateY 는 애니메이션 값이라 className 으로 줄 수 없음
      style={{ transform: [{ translateY }] }}
    >
      <View pointerEvents="box-none" onLayout={onContentLayout}>
        {/* 나무판 위 빈 자리: 타일이 튀어나오는 공간이고, 터치는 아래 방으로 통과시킨다 */}
        <View pointerEvents="none" style={{ height: sheetClosedHeight - careDockHeight }} />
        <View className="rounded-t-[22px] border-t-[3px] border-room-wood-line pb-3" style={WOOD_STYLE}>
          {/* 나뭇결 */}
          <View pointerEvents="none" className="absolute inset-x-0 top-6 h-[1.5px] bg-room-wood-grain" />
          <View pointerEvents="none" className="absolute inset-x-0 top-12 h-[1.5px] bg-room-wood-grain" />
          {children}
        </View>
      </View>
    </Animated.View>
  );
}
