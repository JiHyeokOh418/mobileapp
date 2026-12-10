import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';

import AnimatedImage from '@/components/common/AnimatedImage';
import { cn } from '@/lib/utils';

import { getIdleAnimSource, getPointJumpSource } from './characterAnim';
import { getCharacterLayers, type CharacterLayerParams } from './characterAssets';

/** 표정이 바뀔 때·점프가 끝날 때 겹쳐 바꾸는 시간 */
const FIGURE_TRANSITION_MS = 150;

interface CharacterFigureProps extends CharacterLayerParams {
  /** 캐릭터를 넣을 자리의 크기 클래스. 예) "h-[108px] w-[76px]" */
  className?: string;
  accessibilityLabel?: string;
  /** false 면 움직이는 그림(idle)이 있어도 정적 레이어로 보여 준다 (예: 마이룸) */
  animated?: boolean;
  /** true 면 뛰는 그림(point_jump, 터치·포인트 받을 때)을 재생한다. 그림이 없으면(벚꽃이 아닌 3·4단계) 평소 모습 */
  jumping?: boolean;
}

/**
 * 몸통 → 표정 → 머리 위 식물 순으로 레이어를 겹쳐 캐릭터를 조립.
 *
 * 캔버스 여백을 뺀 캐릭터 영역(CHARACTER_FRAME, 306×450)을 자리 높이에 맞춰 가운데·아래 정렬한다.
 * - 프레임: aspect 0.68 (= 306 / 450)
 * - 480 캔버스: 프레임 너비의 156.86% (= 480 / 306), 왼쪽 -28.1% (= -86 / 306), 위 -3.33% (= -15 / 450)
 *
 * 움직이는 그림(idle)이 있으면 레이어 대신 그것을 재생한다.
 * - idle 352×464 캔버스는 480 캔버스의 (64.5, 7.5) 에서 시작하는 같은 배율 영역
 * - 프레임 기준: 너비 115.03% (= 352 / 306), 높이 103.11% (= 464 / 450), 왼쪽 -7.03% (= -21.5 / 306), 위 -1.67% (= -7.5 / 450)
 * - point_jump 352×534 캔버스는 idle 캔버스 위로 70 을 더한 것: 높이 118.67% (= 534 / 450), 위 -17.22% (= -77.5 / 450)
 * - 표정이 바뀔 때는 idle 그림을 짧게 겹쳐 바꿔서 툭 끊기지 않게 한다
 * - 점프는 idle 그림을 갈아 끼우지 않고 위에 따로 올린다. 점프 그림이 화면에 나타나면 idle 을 숨기고,
 *   점프가 끝나면 계속 재생되던 idle 을 보여 주고 점프 그림은 짧게 흐려지며 사라진다.
 *   (같은 칸에서 점프 ↔ idle 로 갈아 끼우면 iOS 에서 바뀌는 순간 캐릭터가 아래로 내려갔다 올라오는 것처럼 보였다)
 */
export default function CharacterFigure({
  level,
  expressionId,
  flowerId,
  className,
  accessibilityLabel = '캐릭터',
  animated = true,
  jumping = false,
}: CharacterFigureProps) {
  const layers = getCharacterLayers({ level, expressionId, flowerId });
  const idleSource = animated ? getIdleAnimSource({ level, expressionId, flowerId }) : null;
  const jumpSource = animated && jumping ? getPointJumpSource({ level, flowerId }) : null;
  /** 점프 그림이 화면에 나타났는지 (나타나기 전에 idle 을 숨기면 잠깐 비어 보인다) */
  const [jumpDisplayed, setJumpDisplayed] = useState(false);
  if (!jumpSource && jumpDisplayed) setJumpDisplayed(false);

  return (
    <View
      className={cn('items-center justify-end', className)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      <View className="aspect-[0.68] h-full">
        {idleSource ? (
          <>
            <AnimatedImage
              source={idleSource}
              autoplay
              contentFit="contain"
              transition={FIGURE_TRANSITION_MS}
              className={cn('absolute left-[-7.03%] top-[-1.67%] h-[103.11%] w-[115.03%]', jumpDisplayed && 'opacity-0')}
            />
            {jumpSource && (
              <Animated.View exiting={FadeOut.duration(FIGURE_TRANSITION_MS)} style={StyleSheet.absoluteFill}>
                <AnimatedImage
                  source={jumpSource}
                  autoplay
                  contentFit="contain"
                  onDisplay={() => setJumpDisplayed(true)}
                  className="absolute left-[-7.03%] top-[-17.22%] h-[118.67%] w-[115.03%]"
                />
              </Animated.View>
            )}
          </>
        ) : (
          <View className="absolute left-[-28.1%] top-[-3.33%] aspect-square w-[156.86%]">
            {[layers.body, layers.expression, layers.plant].map((source, index) => (
              // 웹(react-native-web)의 Image 는 style 에 크기가 없으면 원본 크기(480)를 인라인 스타일로 넣어
              // h-full/w-full 을 덮어쓴다 → !(important) 로 우선시킨다
              <Image key={index} source={source} className="absolute inset-0 !h-full !w-full" resizeMode="contain" />
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
