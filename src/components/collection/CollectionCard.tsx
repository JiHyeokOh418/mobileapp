import { Image, Text, View } from 'react-native';

import {
  CHARACTER_FLOWERS,
  getCharacterLayers,
  type CharacterLayerParams,
} from '@/components/character/characterAssets';
import type { CollectionCardModel, CollectionVisual } from '@/components/collection/collectionView';
import { getItemImage } from '@/components/item/itemAssets';
import { PAPER_BORDER, PAPER_DASH, PAPER_FAINT_TEXT, PAPER_FILL, PAPER_GLOW, PAPER_SHADOW, PaperGrain } from '@/components/scene/paper';
import { cn } from '@/lib/utils';

/** 못 모은 카드: 무엇인지 흐릿하게만 보이도록 (blurRadius 는 prop 이라 className 으로 줄 수 없음) */
const UNCOLLECTED_BLUR_RADIUS = 6;

interface CollectionCardProps {
  card: CollectionCardModel;
  /** 표정 카드에 그릴 내 마음이 (레벨·꽃). 표정 id 는 카드 값을 쓴다 */
  character: CharacterLayerParams;
}

interface VisualProps {
  visual: CollectionVisual;
  character: CharacterLayerParams;
  dimmed: boolean;
}

/**
 * 카드 위쪽 그림 (높이 120, 카드 테두리 밖으로 나가는 부분은 잘림).
 * - 꽃: 480 캔버스 bloom 레이어를 288dp 로 그려 꽃 영역(캔버스 y 23~181, 가운데 x 240)이 가운데 오게 둔다
 * - 표정: 내 마음이 레이어를 264dp 로 그려 얼굴(캔버스 가운데 x 239, y 318)을 가운데에 둔다 → 몸 가장자리는 잘림
 * - 간식: 아이템 이미지를 가운데에
 */
function CardVisual({ visual, character, dimmed }: VisualProps) {
  const blurRadius = dimmed ? UNCOLLECTED_BLUR_RADIUS : 0;
  const imageDim = dimmed && 'opacity-50';

  if (visual.type === 'flower') {
    const flower = CHARACTER_FLOWERS.find((f) => f.id === visual.flowerId);
    if (!flower) return null;
    return (
      <Image
        source={flower.bloom}
        resizeMode="contain"
        blurRadius={blurRadius}
        className={cn('absolute left-1/2 top-0 -ml-[144px] !h-[288px] !w-[288px]', imageDim)}
      />
    );
  }

  if (visual.type === 'expression') {
    const layers = getCharacterLayers({ ...character, expressionId: visual.expressionId });
    return (
      <View className={cn('absolute left-1/2 top-[-115px] -ml-[131px] h-[264px] w-[264px]', imageDim)}>
        {[layers.body, layers.expression, layers.plant].map((source, index) => (
          <Image
            key={index}
            source={source}
            resizeMode="contain"
            blurRadius={blurRadius}
            className="absolute inset-0 !h-full !w-full"
          />
        ))}
      </View>
    );
  }

  const image = getItemImage(visual.itemId);
  return (
    <View className="flex-1 items-center justify-center">
      {image ? (
        <Image
          source={image}
          resizeMode="contain"
          blurRadius={blurRadius}
          className={cn('h-20 w-20', imageDim)}
        />
      ) : (
        <View className="h-20 w-20 rounded-button bg-placeholder" />
      )}
    </View>
  );
}

/**
 * 도감 카드 (2열 그리드의 한 칸, 꽃·표정·간식 공용).
 * - 모음: 크림 종이 카드 / 그림 뒤 은은한 빛 / 이름 / 계절·번호 / 날짜·꽃말 등
 * - 못 모음: 베이지 점선 카드 + 흐린 그림, 이름은 ??? (자물쇠·힌트 문구는 넣지 않음)
 */
export default function CollectionCard({ card, character }: CollectionCardProps) {
  const { collected } = card;

  return (
    // 그림자는 overflow-hidden 에 잘리지 않게 바깥 상자에 (못 모은 카드는 그림자 없음)
    <View className="flex-1 rounded-[18px]" style={collected ? { boxShadow: PAPER_SHADOW } : undefined}>
      <View
        accessible
        accessibilityLabel={collected ? `${card.name}, ${card.subText}` : `아직 모으지 않음, ${card.subText}`}
        className={cn('flex-1 overflow-hidden rounded-[18px]', collected ? 'border' : 'border-[1.5px] border-dashed bg-fill')}
        style={collected ? { borderColor: PAPER_BORDER, backgroundImage: PAPER_FILL } : { borderColor: PAPER_DASH }}
      >
        <PaperGrain />
        <View className="h-[120px] w-full overflow-hidden">
          {collected && (
            <View pointerEvents="none" className="absolute left-1/2 top-3.5 -ml-[60px] h-[100px] w-[120px]" style={{ backgroundImage: PAPER_GLOW }} />
          )}
          <CardVisual visual={card.visual} character={character} dimmed={!collected} />
        </View>

        <View className="px-4 pb-4 pt-2">
          <Text
            className={cn('font-noto-bold text-17', collected && 'text-ink')}
            style={collected ? undefined : { color: PAPER_FAINT_TEXT }}
            numberOfLines={1}
          >
            {collected ? card.name : '???'}
          </Text>
          <Text
            className={cn('mt-0.5 font-noto-medium text-13', collected && 'text-ink-sub')}
            style={collected ? undefined : { color: PAPER_FAINT_TEXT }}
            numberOfLines={1}
          >
            {card.subText}
          </Text>
          {card.metaText && (
            <Text className="mt-0.5 font-noto text-11 text-ink-muted" numberOfLines={1}>
              {card.metaText}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}
