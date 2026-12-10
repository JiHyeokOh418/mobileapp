import { Image, Text, View, type ImageSourcePropType } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { CHARACTER_FLOWERS, getCharacterLayers } from '@/components/character/characterAssets';
import type { CollectionTab } from '@/components/collection/collectionView';
import { emojiSource, type EmojiName } from '@/components/common/Emoji';
import { Grain } from '@/components/scene/sceneParts';
import { cn } from '@/lib/utils';

/** 표지 크기 (dp). 스티커 자리 좌표는 이 크기 기준 */
export const BOOK_WIDTH = 212;
export const BOOK_HEIGHT = 280;

/**
 * 표지 색 (NativeWind 는 조합한 클래스 이름을 못 읽어서 통째로 적는다).
 * 도감 메인 버튼·상세 도감 탭·계절 칩도 이 책 색을 따른다 (soft = 연한 바탕, ink = 진한 글자, edge = 테두리)
 */
export const BOOK_TONE: Record<
  CollectionTab,
  { cover: string; line: string; clasp: string; button: string; soft: string; ink: string; edge: string; buttonShadow: string }
> = {
  flower: {
    cover: 'bg-book-flower',
    line: 'bg-book-flower-dark',
    clasp: 'bg-book-flower-clasp',
    button: 'bg-book-flower-dark',
    soft: 'bg-book-flower-bg',
    ink: 'text-book-flower-dark',
    edge: 'border-book-flower',
    buttonShadow: '0px 8px 18px rgba(92, 118, 214, 0.28)',
  },
  expression: {
    cover: 'bg-book-face',
    line: 'bg-book-face-dark',
    clasp: 'bg-book-face-clasp',
    button: 'bg-book-face-dark',
    soft: 'bg-book-face-bg',
    ink: 'text-book-face-dark',
    edge: 'border-book-face',
    buttonShadow: '0px 8px 18px rgba(63, 165, 133, 0.28)',
  },
  snack: {
    cover: 'bg-book-snack',
    line: 'bg-book-snack-dark',
    clasp: 'bg-book-snack-clasp',
    button: 'bg-book-snack-dark',
    soft: 'bg-book-snack-bg',
    ink: 'text-book-snack-dark',
    edge: 'border-book-snack',
    buttonShadow: '0px 8px 18px rgba(224, 138, 69, 0.28)',
  },
};

/** 표지 그림자: 크림 바닥 위에 놓인 느낌 (overflow-hidden 에 잘리지 않게 바깥 상자에 준다) */
const COVER_SHADOW = '0px 14px 26px rgba(90, 80, 60, 0.18), 0px 3px 6px rgba(90, 80, 60, 0.1)';
/** 표지 왼쪽 위 은은한 빛 */
const COVER_SHEEN = 'radial-gradient(circle at 30% 16%, rgba(255, 255, 255, 0.32) 0%, rgba(255, 255, 255, 0) 55%)';

/** 제목 글자 색 (한 글자씩 돌아가며). 간식 책은 주황 표지라 분홍·살구 글자가 묻혀서 하늘·라일락으로 바꾼다 */
const TITLE_COLORS: Record<CollectionTab, string[]> = {
  flower: ['text-book-letter-pink', 'text-book-letter-yellow', 'text-book-letter-white', 'text-book-letter-mint', 'text-book-letter-peach'],
  expression: ['text-book-letter-pink', 'text-book-letter-yellow', 'text-book-letter-white', 'text-book-letter-mint', 'text-book-letter-peach'],
  snack: ['text-book-letter-white', 'text-book-letter-sky', 'text-book-letter-yellow', 'text-book-letter-mint', 'text-book-letter-lilac'],
};

/** 파스텔 표지 위 파스텔 글자가 묻히지 않도록 아래로 살짝 진한 그림자 (글자 그림자는 className 으로 줄 수 없음) */
const TITLE_SHADOW = { textShadowColor: 'rgba(31, 42, 61, 0.22)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 };

/** 표지에 붙는 스티커 한 장 */
export type BookSticker =
  | { kind: 'flower'; flowerId: number }
  | { kind: 'expression'; expressionId: number; level: number; flowerId: number | null }
  | { kind: 'image'; source: ImageSourcePropType };

/**
 * 스티커 자리 6개 (x, y = 왼쪽 위, s = 크기, r = 기울기). 먼저 모은 순서대로 1번 자리부터 채운다.
 * 한 번 붙은 스티커는 자리를 옮기지 않아서 "붙여 둔" 느낌이 난다.
 */
const SLOTS = [
  { x: 24, y: 78, s: 70, r: -8 },
  { x: 104, y: 110, s: 78, r: 6 },
  { x: 30, y: 178, s: 56, r: 10 },
  { x: 96, y: 196, s: 50, r: -12 },
  { x: 150, y: 70, s: 42, r: 12 },
  { x: 152, y: 190, s: 44, r: -6 },
] as const;

/** 스티커가 3장 이상이면 함께 붙는 장식 (모은 개수와 무관) */
const DECORATIONS: Record<CollectionTab, { name: EmojiName; x: number; y: number; s: number; r: number }[]> = {
  flower: [
    { name: 'red_heart', x: 170, y: 140, s: 26, r: 12 },
    { name: 'sparkles', x: 66, y: 238, s: 26, r: 0 },
  ],
  expression: [
    { name: 'musical_notes', x: 168, y: 136, s: 28, r: 10 },
    { name: 'red_heart', x: 66, y: 240, s: 24, r: -10 },
  ],
  snack: [
    { name: 'star', x: 170, y: 140, s: 28, r: 12 },
    { name: 'sparkles', x: 66, y: 238, s: 26, r: 0 },
  ],
};

/** 흰 테두리 두께 (dp). 같은 그림을 흰색으로 칠해 조금 크게 뒤에 깐다 (RN 은 외곽선 필터가 없음) */
const OUTLINE = 3;

function Outlined({ source, size }: { source: ImageSourcePropType; size: number }) {
  const scale = (size + OUTLINE * 2) / size;
  return (
    <View style={{ width: size, height: size }}>
      <Image source={source} tintColor="#FFFFFF" resizeMode="contain" style={{ position: 'absolute', width: size, height: size, transform: [{ scale }] }} />
      <Image source={source} resizeMode="contain" style={{ width: size, height: size }} />
    </View>
  );
}

/**
 * 480 캔버스 이미지에서 일부만 잘라 스티커로 보여 준다 (꽃 = 머리 위 꽃 영역, 표정 = 얼굴 영역).
 * crop: 캔버스 좌표 [x, y, w, h]. 흰 테두리는 잘린 상자째 살짝 키운 흰 실루엣으로 만든다
 */
function Cropped({
  sources,
  size,
  crop,
  silhouette = false,
}: {
  sources: ImageSourcePropType[];
  size: number;
  crop: [number, number, number, number];
  /** true 면 흰 테두리 없이 회색 실루엣으로 (아직 무엇인지 모를 때) */
  silhouette?: boolean;
}) {
  const [cx, cy, cw, ch] = crop;
  const k = size / cw;
  const box = { width: size, height: ch * k };
  const canvas = { position: 'absolute' as const, left: -cx * k, top: -cy * k, width: 480 * k, height: 480 * k };
  const scale = (size + OUTLINE * 2) / size;
  return (
    <View style={box}>
      {!silhouette && (
        <View style={[box, { position: 'absolute', overflow: 'hidden', transform: [{ scale }] }]}>
          {sources.map((source, index) => (
            <Image key={index} source={source} tintColor="#FFFFFF" resizeMode="contain" style={canvas} />
          ))}
        </View>
      )}
      <View style={[box, { overflow: 'hidden' }]}>
        {sources.map((source, index) => (
          <Image key={index} source={source} tintColor={silhouette ? '#C3C9D4' : undefined} resizeMode="contain" style={canvas} />
        ))}
      </View>
    </View>
  );
}

/** 꽃 그림 영역 (bloom 캔버스 가운데 위쪽), 얼굴 영역 (마음이 머리~볼) */
const FLOWER_CROP: [number, number, number, number] = [150, 18, 180, 180];
const FACE_CROP: [number, number, number, number] = [86, 134, 306, 230];

/** 스티커 그림 한 장 (도감 메인 아래 카드에서도 쓴다) */
export function StickerImage({ sticker, size, silhouette = false }: { sticker: BookSticker; size: number; silhouette?: boolean }) {
  if (sticker.kind === 'flower') {
    const flower = CHARACTER_FLOWERS.find((f) => f.id === sticker.flowerId);
    if (!flower) return null;
    return <Cropped sources={[flower.bloom]} size={size} crop={FLOWER_CROP} silhouette={silhouette} />;
  }
  if (sticker.kind === 'expression') {
    const layers = getCharacterLayers({ level: sticker.level, expressionId: sticker.expressionId, flowerId: sticker.flowerId });
    return <Cropped sources={[layers.body, layers.expression, layers.plant]} size={size} crop={FACE_CROP} silhouette={silhouette} />;
  }
  return <Outlined source={sticker.source} size={size} />;
}

interface StickerBookProps {
  tab: CollectionTab;
  /** 표지 큰 글자 (FLOWER / FACES / SNACKS) */
  word: string;
  /** 표지 기울기 (도) */
  tilt: number;
  /** 모은 순서대로 정렬한 스티커 (6장보다 많으면 나머지는 "+n") */
  stickers: BookSticker[];
  /** 민무늬 책에 음각처럼 찍히는 그림 */
  emblem: ImageSourcePropType;
  /** 캐러셀 스크롤 위치(가운데 책 = index)와 이 책의 순서. 가운데에 올수록 스티커 표지가 보인다 */
  index: number;
  position: SharedValue<number>;
}

/**
 * 도감 스티커 다이어리 표지 (212×280). 이미지 한 장이 아니라 색 상자 + 앱의 고해상도 그림으로 그려서 깨지지 않는다.
 * 가운데 책은 제목·스티커, 옆 책은 민무늬 + 음각 그림 (스크롤에 따라 서서히 바뀐다)
 */
export default function StickerBook({ tab, word, tilt, stickers, emblem, index, position }: StickerBookProps) {
  const tone = BOOK_TONE[tab];
  const shown = stickers.slice(0, SLOTS.length);
  const overflow = stickers.length - shown.length;

  // 가운데(1)일수록 스티커 표지, 멀어질수록(0) 민무늬
  const frontStyle = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(position.value - index), [0, 0.6], [1, 0], 'clamp'),
  }));
  const plainStyle = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(position.value - index), [0, 0.6], [0, 1], 'clamp'),
  }));

  return (
    <View style={{ width: BOOK_WIDTH, height: BOOK_HEIGHT, transform: [{ rotate: `${tilt}deg` }] }}>
      <View className="absolute inset-0 rounded-l-[6px] rounded-r-[26px]" style={{ boxShadow: COVER_SHADOW }} />
      <View className={cn('absolute inset-0 overflow-hidden rounded-l-[6px] rounded-r-[26px]', tone.cover)}>
        {/* 종이 표지 질감: 왼쪽 위 빛 + 그레인 */}
        <View pointerEvents="none" className="absolute inset-0" style={{ backgroundImage: COVER_SHEEN }} />
        <Grain opacity={0.25} />
        {/* 책등 쪽 세로 줄 */}
        <View className={cn('absolute bottom-0 left-3.5 top-0 w-0.5 opacity-60', tone.line)} />

        <Animated.View style={[{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }, frontStyle]}>
          {/* 알록달록 둥근 영문 제목 */}
          <View className="absolute left-6 right-3.5 top-4 flex-row justify-center">
            {word.split('').map((char, i) => (
              <Text
                key={i}
                className={cn('font-sniglet text-[38px] leading-[42px]', TITLE_COLORS[tab][i % TITLE_COLORS[tab].length])}
                style={TITLE_SHADOW}
              >
                {char}
              </Text>
            ))}
          </View>

          {SLOTS.map((slot, i) => {
            const sticker = shown[i];
            return (
              <View
                key={i}
                style={{ position: 'absolute', left: slot.x, top: slot.y, transform: [{ rotate: `${slot.r}deg` }] }}
              >
                {sticker ? (
                  <StickerImage sticker={sticker} size={slot.s} />
                ) : (
                  // 아직 못 모은 자리: 흰 점선 동그라미
                  <View style={{ width: slot.s, height: slot.s }} className="rounded-full border-2 border-dashed border-white/55" />
                )}
              </View>
            );
          })}

          {shown.length >= 3 &&
            DECORATIONS[tab].map((deco) => (
              <View key={deco.name} style={{ position: 'absolute', left: deco.x, top: deco.y, transform: [{ rotate: `${deco.r}deg` }] }}>
                <Outlined source={emojiSource(deco.name)} size={deco.s} />
              </View>
            ))}

          {overflow > 0 && (
            <View className="absolute bottom-3 right-4 h-8 min-w-8 items-center justify-center rounded-full border-2 border-white bg-white/30 px-1.5">
              <Text className="font-sniglet text-13 text-surface">+{overflow}</Text>
            </View>
          )}
        </Animated.View>

        {/* 옆에 있을 때: 민무늬 + 음각 그림 */}
        <Animated.View style={[{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }, plainStyle]} pointerEvents="none">
          <Image source={emblem} tintColor="#000000" resizeMode="contain" style={{ width: 96, height: 96, opacity: 0.14 }} />
        </Animated.View>
      </View>

      {/* 잠금 탭 */}
      <View className={cn('absolute -right-3 top-[40%] h-11 w-10 items-center justify-center rounded-xl', tone.clasp)}>
        <View className="h-5 w-5 rounded-full bg-surface" />
      </View>
    </View>
  );
}
