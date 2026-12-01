import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Animated, Easing, type LayoutChangeEvent } from 'react-native';

import { layout } from '@/theme';

const { sheetClosedHeight, sheetOpenHeight, sheetAnimationMs } = layout.room;

/**
 * 마이룸 하단 시트(가방 토글) 상태와 애니메이션.
 * - 열림 높이는 시트 내용을 onLayout 으로 측정한 값을 쓰고, 측정 전에는 sheetOpenHeight 를 쓴다.
 * - stageOffset: 시트가 커진 만큼 방 장면을 위로 올리는 translateY 값
 * - 다른 탭으로 나가면 닫힘 상태로 초기화한다.
 */
export function useRoomSheet() {
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [measuredOpenHeight, setMeasuredOpenHeight] = useState(sheetOpenHeight);
  const [sheetHeight] = useState(() => new Animated.Value(sheetClosedHeight));
  const [stageOffset] = useState(() => Animated.multiply(Animated.subtract(sheetHeight, sheetClosedHeight), -1));

  const targetHeight = isInventoryOpen ? Math.max(measuredOpenHeight, sheetClosedHeight) : sheetClosedHeight;

  useEffect(() => {
    const animation = Animated.timing(sheetHeight, {
      toValue: targetHeight,
      duration: sheetAnimationMs,
      easing: Easing.ease,
      // height 는 네이티브 드라이버가 지원하지 않는다
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [sheetHeight, targetHeight]);

  useFocusEffect(
    useCallback(
      () => () => {
        setIsInventoryOpen(false);
        sheetHeight.setValue(sheetClosedHeight);
      },
      [sheetHeight],
    ),
  );

  const onSheetContentLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (!isInventoryOpen) return;
      const height = Math.round(event.nativeEvent.layout.height);
      setMeasuredOpenHeight((prev) => (prev === height ? prev : height));
    },
    [isInventoryOpen],
  );

  const toggleInventory = useCallback(() => setIsInventoryOpen((prev) => !prev), []);
  const closeInventory = useCallback(() => setIsInventoryOpen(false), []);

  return { isInventoryOpen, sheetHeight, stageOffset, onSheetContentLayout, toggleInventory, closeInventory };
}
