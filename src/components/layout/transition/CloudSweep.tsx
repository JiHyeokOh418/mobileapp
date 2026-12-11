import { useState } from 'react';
import {
  Image,
  useWindowDimensions,
  View,
  type ImageSourcePropType,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

/** 구름이 지나가는 방향: ltr = 왼쪽에서 들어와 오른쪽으로 빠짐 */
export type TransitionDirection = 'ltr' | 'rtl';

/**
 * 구름벽 이미지 한 장과, 그 안에서 잰 값 (모두 @1x px).
 * - fillTop ~ fillBottom: 구름이 있는 세로 범위 (위아래는 투명 여백)
 * - solidLeft ~ solidRight: fill 범위의 모든 줄이 빈틈없이 채워진 가로 범위
 * 이미지를 바꾸면 이 값들도 다시 잰다.
 */
interface CloudWall {
  source: ImageSourcePropType;
  width: number;
  height: number;
  fillTop: number;
  fillBottom: number;
  solidLeft: number;
  solidRight: number;
}

/** 전환마다 이 중 하나가 무작위로 지나간다 (design/cloudv2-clean, design/cloud2-cloud3-clean) */
const CLOUD_WALLS: readonly CloudWall[] = [
  {
    source: require('@/assets/images/transition/cloud-wall.png'),
    width: 992,
    height: 1001,
    fillTop: 59,
    fillBottom: 942,
    solidLeft: 239,
    solidRight: 693,
  },
  {
    // 오른쪽 위에 파인 곳이 있어서 꽉 찬 범위가 좁다 (그만큼 더 크게 늘어나 조금 빨리 지나감)
    source: require('@/assets/images/transition/cloud-wall-2.png'),
    width: 906,
    height: 915,
    fillTop: 10,
    fillBottom: 905,
    solidLeft: 218,
    solidRight: 574,
  },
  {
    source: require('@/assets/images/transition/cloud-wall-3.png'),
    width: 992,
    height: 1001,
    fillTop: 54,
    fillBottom: 945,
    solidLeft: 243,
    solidRight: 699,
  },
];

export const CLOUD_VARIANT_COUNT = CLOUD_WALLS.length;

/** 꽉 찬 범위가 화면보다 이만큼 더 넓게 (가장자리 안티에일리어싱·반올림 여유) */
const OVERSCAN = 1.04;

interface CloudSweepProps {
  /** 0 = 진입 쪽 화면 밖, 0.5 = 화면을 빈틈없이 덮음, 1 = 반대편 화면 밖 */
  progress: SharedValue<number>;
  /** 애니메이션 시작과 같은 순간에 바뀌도록 shared value 로 받는다 */
  direction: SharedValue<TransitionDirection>;
  /** 이번에 지나갈 구름 (CLOUD_WALLS 의 index) */
  variant: SharedValue<number>;
}

interface CloudWallLayerProps extends CloudSweepProps {
  wall: CloudWall;
  index: number;
  screenWidth: number;
  screenHeight: number;
}

/**
 * 구름 한 장. progress 0.5 에서 꽉 찬 가로 범위가 화면 폭을, 구름 세로 범위가 화면 높이를 덮도록 늘린다
 * (구름이라 조금 늘어나도 티 안 남). 이번 차례가 아니면 투명
 */
function CloudWallLayer({ wall, index, screenWidth, screenHeight, progress, direction, variant }: CloudWallLayerProps) {
  const scaleX = (screenWidth * OVERSCAN) / (wall.solidRight - wall.solidLeft);
  const scaleY = (screenHeight * OVERSCAN) / (wall.fillBottom - wall.fillTop);
  const drawW = wall.width * scaleX;
  const drawH = wall.height * scaleY;
  // 구름 세로 범위의 가운데를 화면 세로 가운데에
  const top = screenHeight / 2 - ((wall.fillTop + wall.fillBottom) / 2) * scaleY;
  // 0.5 일 때: 꽉 찬 가로 범위의 가운데를 화면 가운데에
  const coverX = screenWidth / 2 - ((wall.solidLeft + wall.solidRight) / 2) * scaleX;

  const style = useAnimatedStyle(() => {
    // ltr: 왼쪽 밖 → 오른쪽 밖. rtl 은 반대
    const ltr = direction.get() === 'ltr';
    const from = ltr ? -drawW : screenWidth;
    const to = ltr ? screenWidth : -drawW;
    return {
      opacity: variant.get() === index ? 1 : 0,
      transform: [{ translateX: interpolate(progress.get(), [0, 0.5, 1], [from, coverX, to]) }],
    };
  });

  return (
    <Animated.View className="absolute left-0" style={[{ top }, style]}>
      <Image source={wall.source} resizeMode="stretch" style={{ width: drawW, height: drawH }} />
    </Animated.View>
  );
}

/**
 * 탭 전환 구름. 화면보다 넓은 구름벽 이미지 한 장이 화면을 가로질러 지나간다.
 * 세 장을 모두 항상 그려 두고(이미지를 미리 불러 두려고) 이번 차례인 한 장만 보인다.
 * 쉬는 동안은 화면 밖에 있다.
 */
export default function CloudSweep({ progress, direction, variant }: CloudSweepProps) {
  // 실제 오버레이 크기 (안드로이드 edge-to-edge 에서 창 높이와 다를 수 있음). 재기 전에는 창 크기
  const window = useWindowDimensions();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const width = size?.width ?? window.width;
  const height = size?.height ?? window.height;
  const onLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setSize((prev) => (prev && prev.width === w && prev.height === h ? prev : { width: w, height: h }));
  };

  return (
    <View pointerEvents="none" className="absolute inset-0 overflow-hidden" onLayout={onLayout}>
      {CLOUD_WALLS.map((wall, index) => (
        <CloudWallLayer
          key={index}
          wall={wall}
          index={index}
          screenWidth={width}
          screenHeight={height}
          progress={progress}
          direction={direction}
          variant={variant}
        />
      ))}
    </View>
  );
}
