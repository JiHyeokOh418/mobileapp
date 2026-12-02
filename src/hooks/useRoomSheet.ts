import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Animated, Easing, type LayoutChangeEvent } from 'react-native';

import { layout } from '@/theme';

const { sheetClosedHeight, sheetOpenHeight, sheetAnimationMs } = layout.room;

/**
 * 마이룸 하단 시트(가방 토글) 상태와 애니메이션.
 * - 시트 내용(가방 패널 포함)은 항상 그려 두고, 전체 높이를 onLayout 으로 한 번 잰다.
 * - 닫혀 있을 때는 시트를 (전체 높이 - 닫힘 높이)만큼 아래로 내려 두고, 열면 0 으로 올린다.
 * - 0(닫힘) ~ 1(열림) 진행값 하나만 네이티브 드라이버로 움직이고, 시트·방 장면 위치는 여기서 계산한다.
 *   → JS 프레임 계산·레이아웃 재계산이 없고, 내용 높이가 바뀌어도 애니메이션이 다시 시작되지 않는다.
 * - 다른 탭으로 나가면 닫힘 상태로 초기화한다.
 */
export function useRoomSheet() {
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  /** 시트 내용 전체 높이. 재기 전에는 null (그 동안 시트를 숨긴다) */
  const [contentHeight, setContentHeight] = useState<number | null>(null);
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: isInventoryOpen ? 1 : 0,
      duration: sheetAnimationMs,
      easing: Easing.ease,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, isInventoryOpen]);

  // 열렸을 때 시트가 더 올라오는 거리 (= 방 장면이 위로 올라가는 거리)
  const travel = Math.max((contentHeight ?? sheetOpenHeight) - sheetClosedHeight, 0);

  const { sheetTranslateY, stageOffset } = useMemo(
    () => ({
      sheetTranslateY: progress.interpolate({ inputRange: [0, 1], outputRange: [travel, 0] }),
      stageOffset: progress.interpolate({ inputRange: [0, 1], outputRange: [0, -travel] }),
    }),
    [progress, travel],
  );

  useFocusEffect(
    useCallback(
      () => () => {
        setIsInventoryOpen(false);
        progress.setValue(0);
      },
      [progress],
    ),
  );

  const onSheetContentLayout = useCallback((event: LayoutChangeEvent) => {
    const height = Math.round(event.nativeEvent.layout.height);
    setContentHeight((prev) => (prev === height ? prev : height));
  }, []);

  const toggleInventory = useCallback(() => setIsInventoryOpen((prev) => !prev), []);
  const closeInventory = useCallback(() => setIsInventoryOpen(false), []);
  /** 상점에서 "마이룸에서 주기/꾸미기"로 돌아왔을 때 가방을 연 채로 보여준다 */
  const openInventory = useCallback(() => setIsInventoryOpen(true), []);

  return {
    isInventoryOpen,
    /** 시트 높이를 재기 전인지 (false 면 시트를 숨긴다) */
    isSheetMeasured: contentHeight !== null,
    sheetTranslateY,
    stageOffset,
    onSheetContentLayout,
    toggleInventory,
    closeInventory,
    openInventory,
  };
}
