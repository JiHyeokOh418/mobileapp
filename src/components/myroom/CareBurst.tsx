import { Ionicons } from '@expo/vector-icons';
import { useEffect, type ReactNode } from 'react';
import { Image, Pressable, Text, View, type ImageSourcePropType } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import type { InteractionResponse } from '@/apis/interaction.api';
import { STAT_LABELS, toCleanliness, toFullness } from '@/components/character/characterProfile';
import { BASIC_ITEM_IDS, getItemImage } from '@/components/item/itemAssets';
import type { InteractionTarget } from '@/components/myroom/ItemUseSheet';
import RoomIcon, { type RoomIconName } from '@/components/myroom/RoomIcon';
import { colors } from '@/theme';

/**
 * 돌봄 "짠!" 연출 (간식주기 · 씻기기 · 놀아주기 · 가방 아이템).
 * 요청이 성공하면 마이룸 장면 위에서 한 번 재생하고, 끝나면(또는 화면을 누르면) onDone → 성장 연출 → 결과 창으로 이어진다.
 * - 간식주기: 쿠키가 날아와 입으로 → 오물오물 → 주황 하트
 * - 씻기기: 몸 주위로 거품 → 살랑살랑 → 거품이 터지며 반짝
 * - 놀아주기: 공이 통통 튀어 와 머리로 튕김 → 점프 → 음표
 * - 가방 아이템: 아이템이 빛을 두르고 떠올라 날아옴 → 점프 → 금빛 고리 + 색종이
 * 시간은 모두 초 단위 (연출 시작 = 0)
 */

export type CareEffectKind = 'snack' | 'wash' | 'play' | 'item';

export interface CareEffect {
  /** 바뀔 때마다 처음부터 다시 재생 */
  id: number;
  kind: CareEffectKind;
  /** 머리 위로 떠오르는 글 (예: 포만감 +30) */
  label: string;
  /** 날아오는 아이템 그림 (가방 아이템) */
  itemImage?: ImageSourcePropType | null;
  /** 출발점: 아래 돌봄 칸 순서 0~3 (간식주기·씻기기·놀아주기·가방) */
  originIndex: number;
}

/** 연출 길이 (초) */
export const CARE_EFFECT_SECONDS: Record<CareEffectKind, number> = { snack: 2.0, wash: 2.0, play: 2.3, item: 2.4 };

/** 뛰는 그림을 시작하는 때 (초): 공·아이템이 마음이에게 닿을 즈음. 간식·씻기기는 뛰지 않는다 */
export const CARE_JUMP_AT_SECONDS: Partial<Record<CareEffectKind, number>> = { play: 0.45, item: 0.65 };

/** 요청 결과 → 연출 내용. before = 요청 전 배고픔·꼬질함 (올라간 만큼을 보여 준다) */
export function getCareEffect(
  target: InteractionTarget,
  result: InteractionResponse,
  before: { hunger: number; dirtiness: number } | null,
): CareEffect {
  const id = Date.now();
  const exp = `경험치 +${result.expGained}`;
  if (target.kind === 'play') return { id, kind: 'play', label: exp, originIndex: 2 };

  const fullnessGain = before ? toFullness(result.hunger) - toFullness(before.hunger) : 0;
  const cleanlinessGain = before ? toCleanliness(result.dirtiness) - toCleanliness(before.dirtiness) : 0;
  const stat =
    cleanlinessGain > 0
      ? `${STAT_LABELS.cleanliness} +${cleanlinessGain}`
      : fullnessGain > 0
        ? `${STAT_LABELS.fullness} +${fullnessGain}`
        : null;

  const { itemId } = target.item;
  if (itemId === BASIC_ITEM_IDS.feed) return { id, kind: 'snack', label: stat ?? exp, originIndex: 0 };
  if (itemId === BASIC_ITEM_IDS.wash) return { id, kind: 'wash', label: stat ?? exp, originIndex: 1 };
  return { id, kind: 'item', label: stat ? `${stat} · ${exp}` : exp, itemImage: getItemImage(itemId), originIndex: 3 };
}

const LABEL_COLOR: Record<CareEffectKind, string> = {
  snack: colors['care-snack'],
  wash: colors['care-wash'],
  play: colors['care-play'],
  item: colors['care-item'],
};
/** 수치 앞 아이콘 (가방 아이템은 그 아이템 그림) */
const FLOATER_ICON = { snack: 'cookie', wash: 'bubbles', play: 'ball', item: 'cookie' } as const satisfies Record<
  CareEffectKind,
  RoomIconName
>;
const FLOATER_ICON_SIZE = 20;
const CONFETTI_COLORS = [
  colors['care-confetti-1'],
  colors['care-confetti-2'],
  colors['care-confetti-3'],
  colors['care-confetti-4'],
  colors['care-confetti-5'],
];
const GLOW_GRADIENT = `radial-gradient(circle, ${colors['care-glow']} 0%, ${colors['care-glow-fade']} 70%)`;
const BUBBLE_GRADIENT = `radial-gradient(circle at 35% 30%, ${colors.surface} 0%, ${colors['care-bubble-mid']} 60%, ${colors['care-bubble-edge']} 100%)`;
/** 머리 위 수치 글자 자리 폭 (마음이 가운데에 맞춘다) */
const FLOATER_WIDTH = 260;
/** 네 갈래 반짝이 (✦) */
const SPARKLE_PATH = 'M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z';

interface Point {
  x: number;
  y: number;
}

/* ---------- 시간 도우미 (worklet) ---------- */

/** a~b 초 사이 진행도 0~1 */
function seg(s: number, a: number, b: number) {
  'worklet';
  return Math.min(Math.max((s - a) / (b - a), 0), 1);
}

function easeOut(x: number) {
  'worklet';
  return 1 - (1 - x) * (1 - x) * (1 - x);
}

/** 0 에서 seconds 까지 흐르는 시계 (초). effectId 가 바뀌면 처음부터 */
function useClock(effectId: number, seconds: number): SharedValue<number> {
  const s = useSharedValue(0);
  useEffect(() => {
    s.value = 0;
    if (seconds > 0) s.value = withTiming(seconds, { duration: seconds * 1000, easing: Easing.linear });
    return () => cancelAnimation(s);
  }, [effectId, seconds, s]);
  return s;
}

/* ---------- 조각들 ---------- */

/** 포물선으로 날아오는 것 (쿠키·아이템). rise 가 있으면 먼저 제자리에서 떠오른 뒤 날아온다 */
function Flyer({
  clock,
  from,
  to,
  start,
  end,
  arc,
  spin = 0,
  rise,
  size,
  children,
}: {
  clock: SharedValue<number>;
  from: Point;
  to: Point;
  start: number;
  end: number;
  arc: number;
  spin?: number;
  rise?: { lift: number };
  size: number;
  children: ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const s = clock.value;
    const p = easeOut(seg(s, start, end));
    const lift = rise ? rise.lift * easeOut(seg(s, 0, start)) : 0;
    const x0 = from.x;
    const y0 = from.y - lift;
    const x = x0 + (to.x - x0) * p;
    const y = y0 + (to.y - y0) * p - arc * Math.sin(Math.PI * p);
    const scale = rise ? (s < start ? 0.6 + 0.6 * easeOut(seg(s, 0, start)) : 1.2 - 0.6 * p) : 1 - 0.4 * p;
    const visible = (rise ? s > 0 : s >= start) && s < end;
    return {
      opacity: visible ? 1 : 0,
      transform: [{ translateX: x - size / 2 }, { translateY: y - size / 2 }, { rotate: `${spin * p}deg` }, { scale }],
    };
  });
  return (
    <Animated.View className="absolute left-0 top-0 items-center justify-center" style={[{ width: size, height: size }, style]}>
      {children}
    </Animated.View>
  );
}

/** 떠오르며 흐려지는 것 (하트·음표) */
function Riser({ clock, at, from, children }: { clock: SharedValue<number>; at: number; from: Point; children: ReactNode }) {
  const style = useAnimatedStyle(() => {
    const p = seg(clock.value, at, at + 0.8);
    return {
      opacity: p > 0 && p < 1 ? 1 - p : 0,
      transform: [{ translateX: from.x - 10 + 6 * Math.sin(p * 6) }, { translateY: from.y - 10 - 60 * p }],
    };
  });
  return (
    <Animated.View className="absolute left-0 top-0" style={style}>
      {children}
    </Animated.View>
  );
}

/** 거품 하나: 몽글몽글 생겼다가 popAt 에 커지며 터진다 */
function Bubble({ clock, center, size, popAt }: { clock: SharedValue<number>; center: Point; size: number; popAt: number }) {
  const style = useAnimatedStyle(() => {
    const s = clock.value;
    const grow = Math.min(1, seg(s, 0.1, 0.55));
    const pop = seg(s, popAt, popAt + 0.25);
    return {
      opacity: grow > 0 && pop < 1 ? 1 - pop : 0,
      transform: [
        { translateX: center.x - size / 2 },
        { translateY: center.y - size / 2 - 4 * Math.sin(s * 5) },
        { scale: grow * (1 + 0.6 * pop) },
      ],
    };
  });
  return (
    <Animated.View
      className="absolute left-0 top-0 rounded-full border border-surface"
      style={[{ width: size, height: size, backgroundImage: BUBBLE_GRADIENT }, style]}
    />
  );
}

/** 반짝이: 켜졌다 꺼진다 */
function Sparkle({ clock, at, center, size, color }: { clock: SharedValue<number>; at: number; center: Point; size: number; color: string }) {
  const style = useAnimatedStyle(() => {
    const v = Math.sin(Math.PI * seg(clock.value, at, at + 0.5));
    return {
      opacity: v,
      transform: [{ translateX: center.x - size / 2 }, { translateY: center.y - size / 2 }, { scale: 0.5 + 0.7 * v }],
    };
  });
  return (
    <Animated.View className="absolute left-0 top-0" style={style}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={SPARKLE_PATH} fill={color} />
      </Svg>
    </Animated.View>
  );
}

/** 공: 칸에서 두 번 통통 튀어 와 머리에 맞고 위로 튕겨 나간다 */
function Ball({ clock, from, side, head }: { clock: SharedValue<number>; from: Point; side: Point; head: Point }) {
  const size = 34;
  const style = useAnimatedStyle(() => {
    const s = clock.value;
    let x = from.x;
    let y = from.y;
    let opacity = 0;
    if (s < 0.35) {
      const p = easeOut(seg(s, 0, 0.35));
      x = from.x + (side.x - from.x) * p;
      y = from.y + (side.y - from.y) * p - 90 * Math.sin(Math.PI * p);
      opacity = 1;
    } else if (s < 0.6) {
      const p = easeOut(seg(s, 0.35, 0.6));
      x = side.x + (head.x - side.x) * p;
      y = side.y + (head.y - side.y) * p - 60 * Math.sin(Math.PI * p);
      opacity = 1;
    } else if (s < 1.4) {
      const p = easeOut(seg(s, 0.6, 1.4));
      x = head.x + 70 * p;
      y = head.y - 90 * p + 40 * p * p;
      opacity = 1 - p;
    }
    return {
      opacity,
      transform: [{ translateX: x - size / 2 }, { translateY: y - size / 2 }, { rotate: `${s * 540}deg` }],
    };
  });
  return (
    <Animated.View className="absolute left-0 top-0" style={style}>
      <RoomIcon name="ball" size={size} />
    </Animated.View>
  );
}

/** 금빛 고리: 넓게 퍼지며 사라진다 */
function Ring({ clock, center }: { clock: SharedValue<number>; center: Point }) {
  const style = useAnimatedStyle(() => {
    const p = seg(clock.value, 0.75, 1.4);
    const size = 180 * easeOut(p);
    return {
      opacity: p > 0 && p < 1 ? 1 - p : 0,
      width: size,
      height: size,
      borderRadius: size / 2,
      transform: [{ translateX: center.x - size / 2 }, { translateY: center.y - size / 2 }],
    };
  });
  return <Animated.View className="absolute left-0 top-0 border-[3px] border-care-item" style={style} />;
}

/** 색종이 한 조각: 부채꼴로 터졌다가 떨어진다 */
function Confetti({ clock, center, index }: { clock: SharedValue<number>; center: Point; index: number }) {
  const angle = ((-160 + index * (140 / 13)) * Math.PI) / 180;
  const style = useAnimatedStyle(() => {
    const p = seg(clock.value, 0.75, 2.0);
    const v = 150 * easeOut(p);
    return {
      opacity: p > 0 && p < 1 ? 1 - p * p * p : 0,
      transform: [
        { translateX: center.x + v * Math.cos(angle) },
        { translateY: center.y + v * Math.sin(angle) + 90 * p * p },
        { rotate: `${index * 47 + p * 400}deg` },
      ],
    };
  });
  return (
    <Animated.View
      className="absolute left-0 top-0 h-1 w-[7px]"
      style={[{ backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length] }, style]}
    />
  );
}

/** 수치 알약: 마이룸 위쪽 레벨·포인트 알약과 같은 크림색 (테두리는 더 얇게) */
const FLOATER_PILL_STYLE = {
  backgroundImage: `linear-gradient(180deg, ${colors['room-pill-top']} 0%, ${colors['room-pill-bottom']} 100%)`,
  boxShadow: '0px 2px 4px rgba(60, 30, 10, 0.25)',
} as const;

/** 머리 위로 떠오르는 수치 (크림 알약 + 아이콘 + 색 글자) */
function Floater({
  clock,
  at,
  head,
  text,
  color,
  icon,
}: {
  clock: SharedValue<number>;
  at: number;
  head: Point;
  text: string;
  color: string;
  icon: ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const p = seg(clock.value, at, at + 1.0);
    return {
      opacity: p <= 0 || p >= 1 ? 0 : p < 0.7 ? 1 : (1 - p) / 0.3,
      transform: [{ translateY: head.y - 28 - 40 * easeOut(p) }, { scale: 0.7 + 0.3 * Math.min(1, p * 4) }],
    };
  });
  return (
    <Animated.View className="absolute top-0 items-center" style={[{ left: head.x - FLOATER_WIDTH / 2, width: FLOATER_WIDTH }, style]}>
      <View
        className="flex-row items-center gap-1 rounded-full border border-room-pill-line py-0.5 pl-1.5 pr-2.5"
        style={FLOATER_PILL_STYLE}
      >
        {icon}
        <Text className="font-noto-bold text-14" style={{ color }}>
          {text}
        </Text>
      </View>
    </Animated.View>
  );
}

/* ---------- 마음이 움직임 ---------- */

/**
 * 연출 중 마음이 자체의 움직임 (RoomStage 가 마음이 그림을 감싼다).
 * 간식: 오물오물(위아래로 눌렸다 펴짐) · 씻기기: 살랑살랑 · 놀아주기·가방: 뛰는 그림이 없을 때만 코드로 통통
 */
export function CareMascotMotion({
  effect,
  canJump,
  children,
}: {
  effect: CareEffect | null;
  canJump: boolean;
  children: ReactNode;
}) {
  const kind = effect?.kind ?? null;
  const clock = useClock(effect?.id ?? 0, effect ? CARE_EFFECT_SECONDS[effect.kind] : 0);
  const jumpAt = kind ? (CARE_JUMP_AT_SECONDS[kind] ?? null) : null;
  const hop = jumpAt !== null && !canJump;

  const style = useAnimatedStyle(() => {
    const s = clock.value;
    if (kind === 'snack') {
      const c = seg(s, 0.45, 1.1);
      const chew = c > 0 && c < 1 ? Math.sin(c * Math.PI * 4) : 0;
      return { transform: [{ scaleX: 1 + 0.05 * chew }, { scaleY: 1 - 0.07 * chew }] };
    }
    if (kind === 'wash') {
      const f = seg(s, 0.1, 1.0);
      return { transform: [{ rotate: `${f > 0 && f < 1 ? 4 * Math.sin(f * Math.PI * 5) : 0}deg` }] };
    }
    if (hop && jumpAt !== null) {
      const h = seg(s, jumpAt, jumpAt + 0.6);
      return { transform: [{ translateY: -24 * Math.sin(Math.PI * h) }] };
    }
    return { transform: [] };
  });

  return (
    <Animated.View className="h-full w-full" style={[{ transformOrigin: '50% 100%' }, style]}>
      {children}
    </Animated.View>
  );
}

/* ---------- 연출 전체 ---------- */

interface CareBurstProps {
  effect: CareEffect;
  /** 마음이 그림 자리 (장면 좌표) */
  mascot: { left: number; top: number; width: number; height: number };
  /** 출발점: 누른 돌봄 칸 (장면 좌표) */
  origin: Point;
  /** 끝나거나 화면을 누르면 */
  onDone: () => void;
}

export default function CareBurst({ effect, mascot, origin, onDone }: CareBurstProps) {
  const seconds = CARE_EFFECT_SECONDS[effect.kind];
  const clock = useClock(effect.id, seconds);

  useEffect(() => {
    const timer = setTimeout(onDone, seconds * 1000);
    return () => clearTimeout(timer);
  }, [effect.id, seconds, onDone]);

  const cx = mascot.left + mascot.width / 2;
  const mouth = { x: cx, y: mascot.top + mascot.height * 0.55 };
  const head = { x: cx, y: mascot.top + 8 };
  const body = { x: cx, y: mascot.top + mascot.height * 0.6 };

  let parts: ReactNode = null;
  if (effect.kind === 'snack') {
    parts = (
      <>
        <Flyer clock={clock} from={origin} to={mouth} start={0.05} end={0.45} arc={110} spin={300} size={40}>
          <RoomIcon name="cookie" size={40} />
        </Flyer>
        {[
          { dx: -34, at: 0.7 },
          { dx: 30, at: 0.85 },
          { dx: -6, at: 1.0 },
        ].map(({ dx, at }) => (
          <Riser key={dx} clock={clock} at={at} from={{ x: cx + dx, y: head.y }}>
            <Ionicons name="heart" size={20} color={colors['care-heart']} />
          </Riser>
        ))}
      </>
    );
  } else if (effect.kind === 'wash') {
    const bubbles = Array.from({ length: 9 }, (_, i) => {
      const angle = (i * 40 * Math.PI) / 180;
      const r = 36 + 8 * (i % 3);
      return { key: i, center: { x: body.x + r * Math.cos(angle), y: body.y + r * 0.9 * Math.sin(angle) }, size: 12 + 6 * (i % 3) };
    });
    parts = (
      <>
        {bubbles.map((b) => (
          <Bubble key={b.key} clock={clock} center={b.center} size={b.size} popAt={1.0} />
        ))}
        {[
          { dx: -26, dy: -38, at: 1.15 },
          { dx: 30, dy: -12, at: 1.35 },
          { dx: -12, dy: 28, at: 1.5 },
          { dx: 20, dy: -58, at: 1.65 },
        ].map(({ dx, dy, at }) => (
          <Sparkle key={at} clock={clock} at={at} center={{ x: body.x + dx, y: body.y + dy }} size={18} color={colors['care-glint']} />
        ))}
      </>
    );
  } else if (effect.kind === 'play') {
    parts = (
      <>
        <Ball clock={clock} from={origin} side={{ x: cx + 60, y: mascot.top + mascot.height }} head={head} />
        {[
          { dx: -44, at: 0.9, color: colors['care-play'] },
          { dx: 40, at: 1.05, color: colors['care-item'] },
          { dx: -10, at: 1.2, color: colors['care-wash'] },
        ].map(({ dx, at, color }) => (
          <Riser key={dx} clock={clock} at={at} from={{ x: cx + dx, y: head.y }}>
            <Ionicons name="musical-note" size={20} color={color} />
          </Riser>
        ))}
      </>
    );
  } else {
    parts = (
      <>
        <Flyer clock={clock} from={origin} to={mouth} start={0.35} end={0.75} arc={70} rise={{ lift: 90 }} size={64}>
          <View className="absolute inset-0 rounded-full" style={{ backgroundImage: GLOW_GRADIENT }} />
          {effect.itemImage ? (
            <Image source={effect.itemImage} resizeMode="contain" style={{ width: 44, height: 44 }} />
          ) : (
            <RoomIcon name="cookie" size={44} />
          )}
        </Flyer>
        <Ring clock={clock} center={body} />
        {Array.from({ length: 14 }, (_, i) => (
          <Confetti key={i} clock={clock} center={body} index={i} />
        ))}
      </>
    );
  }

  const floaterAt = { snack: 1.0, wash: 1.1, play: 1.3, item: 1.2 }[effect.kind];
  const floaterIcon =
    effect.kind === 'item' && effect.itemImage ? (
      <Image source={effect.itemImage} resizeMode="contain" style={{ width: FLOATER_ICON_SIZE, height: FLOATER_ICON_SIZE }} />
    ) : (
      <RoomIcon name={FLOATER_ICON[effect.kind]} size={FLOATER_ICON_SIZE} />
    );

  return (
    <Pressable
      className="absolute inset-0"
      onPress={onDone}
      accessibilityRole="button"
      accessibilityLabel={`${effect.label}, 눌러서 넘기기`}
    >
      <View pointerEvents="none" className="absolute inset-0">
        {parts}
        <Floater
          clock={clock}
          at={floaterAt}
          head={head}
          text={effect.label}
          color={LABEL_COLOR[effect.kind]}
          icon={floaterIcon}
        />
      </View>
    </Pressable>
  );
}
