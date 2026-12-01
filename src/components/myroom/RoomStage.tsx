import { useState } from 'react';
import { Animated, Image, View, type ImageSourcePropType, type LayoutChangeEvent } from 'react-native';

import { layout } from '@/theme';

const {
  floorHeight,
  mascotWidth,
  mascotHeight,
  mascotShadowWidth,
  mascotShadowHeight,
  sheetClosedHeight,
} = layout.room;

interface RoomStageProps {
  mascotName: string;
  mascotSource: ImageSourcePropType | null;
  /** 시트가 열린 만큼 장면을 위로 올리는 값 (useRoomSheet 의 stageOffset) */
  offsetY: Animated.AnimatedNode;
}

/**
 * 방 장면 (벽 + 바닥 + 마음이).
 * 배경 이미지가 들어오기 전까지 벽(가구 배치 불가)과 바닥(가구 배치 가능) 구역만 단색으로 구분한다.
 * 보이는 바닥은 기기와 상관없이 floorHeight 로 고정하고 닫힌 시트 바로 위에 붙인다. 남는 위쪽 공간은 모두 벽.
 * 마음이는 보이는 바닥 한가운데에 발끝이 오도록 배치한다 (바닥 기준 좌표라 기기마다 같은 위치).
 * 좌표가 측정한 화면 높이에 따라 달라지므로 위치·크기는 style 로 전달한다.
 */
export default function RoomStage({ mascotName, mascotSource, offsetY }: RoomStageProps) {
  const [stageHeight, setStageHeight] = useState(0);

  const onLayout = (event: LayoutChangeEvent) => setStageHeight(event.nativeEvent.layout.height);

  const visibleBottom = stageHeight - sheetClosedHeight;
  const floorTop = visibleBottom - floorHeight;
  const mascotFeetY = floorTop + floorHeight / 2;

  return (
    <Animated.View
      // 높이 측정 전 첫 프레임에는 벽 색으로 채워 둔다
      className="absolute inset-0 bg-room-wall"
      style={{ transform: [{ translateY: offsetY }] }}
      onLayout={onLayout}
    >
      {stageHeight > 0 && (
        <>
          {/* 바닥: 소실점 없는 정면 구도. 시트가 열리며 장면이 올라가도 빈 곳이 보이지 않게 아래로 넉넉히 늘린다 */}
          <View className="absolute inset-x-0 bg-room-floor" style={{ top: floorTop, bottom: -stageHeight }} />

          {/* 발밑 그림자 (방사형 그라데이션 근사: 바깥 옅은 타원 + 안쪽 진한 타원) */}
          <View
            className="absolute items-center justify-center self-center rounded-full bg-mascot-shadow/15"
            style={{
              top: mascotFeetY - mascotShadowHeight / 2,
              width: mascotShadowWidth,
              height: mascotShadowHeight,
            }}
          >
            <View
              className="rounded-full bg-mascot-shadow/15"
              style={{ width: mascotShadowWidth * 0.7, height: mascotShadowHeight * 0.6 }}
            />
          </View>

          {mascotSource ? (
            <Image
              source={mascotSource}
              resizeMode="contain"
              accessibilityLabel={`${mascotName} 캐릭터`}
              className="absolute self-center"
              style={{ top: mascotFeetY - mascotHeight, width: mascotWidth, height: mascotHeight }}
            />
          ) : (
            <View
              accessibilityLabel={`${mascotName} 캐릭터`}
              className="absolute self-center rounded-card bg-placeholder"
              style={{ top: mascotFeetY - mascotHeight, width: mascotWidth, height: mascotHeight }}
            />
          )}
        </>
      )}
    </Animated.View>
  );
}
