import { Image, View } from 'react-native';

import { cn } from '@/lib/utils';

import { getCharacterLayers, type CharacterLayerParams } from './characterAssets';

interface CharacterFigureProps extends CharacterLayerParams {
  /** 캐릭터를 넣을 자리의 크기 클래스. 예) "h-[108px] w-[76px]" */
  className?: string;
  accessibilityLabel?: string;
}

/**
 * 몸통 → 표정 → 머리 위 식물 순으로 레이어를 겹쳐 캐릭터를 조립.
 *
 * 캔버스 여백을 뺀 캐릭터 영역(CHARACTER_FRAME, 306×450)을 자리 높이에 맞춰 가운데·아래 정렬한다.
 * - 프레임: aspect 0.68 (= 306 / 450)
 * - 480 캔버스: 프레임 너비의 156.86% (= 480 / 306), 왼쪽 -28.1% (= -86 / 306), 위 -3.33% (= -15 / 450)
 */
export default function CharacterFigure({
  level,
  expressionId,
  flowerId,
  className,
  accessibilityLabel = '캐릭터',
}: CharacterFigureProps) {
  const layers = getCharacterLayers({ level, expressionId, flowerId });

  return (
    <View
      className={cn('items-center justify-end', className)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      <View className="aspect-[0.68] h-full">
        <View className="absolute left-[-28.1%] top-[-3.33%] aspect-square w-[156.86%]">
          {[layers.body, layers.expression, layers.plant].map((source, index) => (
            // 웹(react-native-web)의 Image 는 style 에 크기가 없으면 원본 크기(480)를 인라인 스타일로 넣어
            // h-full/w-full 을 덮어쓴다 → !(important) 로 우선시킨다
            <Image key={index} source={source} className="absolute inset-0 !h-full !w-full" resizeMode="contain" />
          ))}
        </View>
      </View>
    </View>
  );
}
