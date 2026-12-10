import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import Emoji, { type EmojiName } from '@/components/common/Emoji';
import { colors } from '@/theme';

/**
 * 홈 하늘 장면·AI 상담 방 장면이 같이 쓰는 조각들.
 * 그림 좌표는 시안(폭 390) 기준이라 가로 위치는 sx(화면 폭 / 390)를 곱해 쓴다
 */

export const DESIGN_WIDTH = 390;

/** 0 → 1 을 계속 반복하는 시계. 동작 줄이기 설정이면 0 에 멈춘다 */
export function useLoop(durationMs: number, reduceMotion: boolean): SharedValue<number> {
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    t.value = withRepeat(withTiming(1, { duration: durationMs, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(t);
  }, [durationMs, reduceMotion, t]);
  return t;
}

/** 0 → 1 → 0 부드러운 물결 */
export function wave(t: number, phase = 0) {
  'worklet';
  const p = (t + phase) % 1;
  return (1 - Math.cos(2 * Math.PI * p)) / 2;
}

/** 'r, g, b' + 투명도 → rgba 문자열 */
export const rgba = (rgb: string, a: number) => `rgba(${rgb}, ${a})`;

export interface BlobSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  /** 'r, g, b' */
  rgb: string;
  alpha: number;
}

/**
 * 가장자리가 번지는 둥근 덩어리 (구름·빛·나뭇잎). iOS 는 blur 가 안 돼서 원형 그라데이션을 쓰고,
 * 납작한 모양은 정사각형을 세로로 눌러 만든다 (넓은 상자에 원형 그라데이션을 주면 위아래가 잘려 보여서).
 * y 대신 bottom 을 주면 장면 아래에서부터 잰다. drift 를 주면 clock 에 맞춰 좌우로 오간다
 */
export function SoftBlob({
  spec,
  sx,
  bottom,
  drift,
  clock,
  phase = 0,
  rotate = 0,
}: {
  spec: BlobSpec;
  sx: number;
  bottom?: number;
  drift?: number;
  clock?: SharedValue<number>;
  phase?: number;
  rotate?: number;
}) {
  const size = spec.w * sx;
  const offset = (size - spec.h) / 2;
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: drift && clock ? drift * Math.sin(2 * Math.PI * (clock.value + phase)) : 0 },
      { rotate: `${rotate}deg` },
      { scaleY: spec.h / spec.w },
    ],
  }));
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: spec.x * sx,
          ...(bottom === undefined ? { top: spec.y - offset } : { bottom: bottom - offset }),
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundImage: `radial-gradient(circle, ${rgba(spec.rgb, spec.alpha)} 0%, ${rgba(spec.rgb, 0)} 70%)`,
        },
        style,
      ]}
    />
  );
}

const GRAIN = require('@/assets/images/home/grain.png');

/** 손으로 그린 질감 (그레인). 장면 위에 얇게 깐다. 크기를 주지 않으면 부모를 꽉 채운다 (예: 기록 노트 표지) */
export function Grain({ width, height, opacity = 0.22 }: { width?: number; height?: number; opacity?: number }) {
  const size = width === undefined || height === undefined ? { right: 0, bottom: 0 } : { width, height };
  return (
    <Image
      source={GRAIN}
      resizeMode="repeat"
      style={{ position: 'absolute', left: 0, top: 0, ...size, opacity, mixBlendMode: 'overlay' }}
    />
  );
}

/** 하늘 장면 위 뒤로가기 버튼: 반투명 흰 원 + 진한 남색 화살표 */
export function GlassBackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="뒤로가기"
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full border border-glass-line bg-chip active:opacity-70"
    >
      <Ionicons name="chevron-back" size={22} color={colors['home-sky-ink']} />
    </Pressable>
  );
}

/**
 * 단계별 마음이 머리 끝 위치 (캐릭터 자리 위에서부터 px, 자리 높이 185 기준).
 * 자리는 꽃이 핀 모습까지 들어가는 높이라 어린 단계일수록 위가 비어 있다.
 * 봉오리·꽃 단계는 꽃마다 높이가 달라서 아래 꽃별 표를 먼저 보고, 꽃을 모를 때만 이 값(가장 높은 꽃 기준)을 쓴다
 */
const HEAD_TOP_BY_LEVEL: Record<number, number> = { 1: 48, 2: 25, 3: 1, 4: 4 };
/**
 * 꽃별 머리(꽃 끝) 위치 [3단계 봉오리, 4단계 만개]. 키는 꽃 id (characterAssets 의 CHARACTER_FLOWERS).
 * 꽃 그림에서 그려진 부분의 맨 위를 재서 자리 높이 185 기준으로 바꾼 값 (그림이 바뀌면 다시 잰다)
 */
const HEAD_TOP_BY_FLOWER: Record<number, readonly [number, number]> = {
  1: [9, 5],
  2: [17, 12],
  3: [16, 12],
  4: [16, 8],
  5: [16, 10],
  6: [16, 10],
  7: [16, 13],
  8: [1, 8],
  9: [18, 13],
  10: [17, 7],
  11: [11, 4],
  12: [19, 12],
  13: [16, 11],
  14: [25, 16],
  15: [18, 10],
  16: [16, 14],
  17: [18, 10],
  18: [12, 7],
  19: [20, 13],
};
/** 말풍선 아래와 마음이 머리 사이 간격. 꼬리 11px 을 포함해 꼬리 끝과 머리 사이는 9px */
const BUBBLE_GAP = 20;

/** 마음이 머리(새싹·꽃 끝) 위치: 봉오리·만개는 꽃마다 다르다 */
function headTop(level: number, flowerId?: number | null) {
  const byFlower = flowerId != null && (level === 3 || level === 4) ? HEAD_TOP_BY_FLOWER[flowerId] : undefined;
  if (byFlower) return byFlower[level === 3 ? 0 : 1];
  return HEAD_TOP_BY_LEVEL[level] ?? 0;
}

/**
 * 말풍선 바로 아래 마음이 자리에 줄 위쪽 여백: 자라도, 꽃이 달라도 말풍선 꼬리와 새싹·꽃 끝 사이가 같도록 올리고 내린다
 */
export const mascotTopMargin = (level: number, flowerId?: number | null) => BUBBLE_GAP - headTop(level, flowerId);

/** 말풍선 꼬리: 양옆이 오목하게 휘어 끝이 둥글게 모이는 모양 (26×11) */
const TAIL_PATH = 'M0 0 H26 C18.5 0 15.2 3.6 13.6 10.2 C13.4 11 12.6 11 12.4 10.2 C10.8 3.6 7.5 0 0 0 Z';

interface SpeechBubbleProps {
  /** 두 줄 (둘째 줄 끝에 이모지) */
  lines: readonly [string, string];
  emoji: EmojiName;
  /** 반투명 칸 색 (장면에 맞춘다) */
  color: string;
  /** 글자 색 */
  textColor: string;
}

/** 마음이가 건네는 말풍선: 테두리 없는 반투명 칸 + 아래로 휘어 내려오는 꼬리 */
export function SpeechBubble({ lines, emoji, color, textColor }: SpeechBubbleProps) {
  return (
    <View className="max-w-[330px] items-center rounded-[18px] px-[18px] py-2.5" style={{ backgroundColor: color }}>
      <Text className="text-center font-noto-bold text-16 leading-6" style={{ color: textColor }}>
        {lines[0]}
      </Text>
      <View className="flex-row items-center gap-1">
        <Text className="text-center font-noto-bold text-16 leading-6" style={{ color: textColor }}>
          {lines[1]}
        </Text>
        <Emoji name={emoji} size={16} />
      </View>
      {/* 꼬리: 말풍선 바로 아래 가운데에 붙인다 (겹치면 반투명 색이 진해져 줄이 보인다).
          Svg 에 left: '50%' + 음수 margin 을 주면 기기에서 가운데로 오지 않아, 가로로 꽉 찬 줄 안에서 가운데 정렬한다 */}
      <View pointerEvents="none" className="absolute inset-x-0 -bottom-[11px] items-center">
        <Svg width={26} height={11} viewBox="0 0 26 11">
          <Path d={TAIL_PATH} fill={color} />
        </Svg>
      </View>
    </View>
  );
}
