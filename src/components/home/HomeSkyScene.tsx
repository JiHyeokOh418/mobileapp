import { View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { DESIGN_WIDTH, Grain, SoftBlob, useLoop, wave } from '@/components/scene/sceneParts';
import { HOME_SCENES, type HomeSceneId } from '@/constants/homeScene';
import { colors } from '@/theme';

/**
 * 홈 위쪽 날씨 장면 (하늘 + 날씨 연출 + 언덕 + 그레인).
 * 좌표는 시안(폭 390) 기준이라 가로는 화면 폭에 맞춰 늘리고, 언덕·꽃은 장면 아래에서부터 잰다.
 * 장식이라 터치·화면 읽기에서 빼고, 동작 줄이기 설정이면 모두 멈춘다
 */

/** 언덕 높이 (장면 맨 아래에서부터). 마음이 발이 언덕 위쪽 30px 쯤에 놓인다 */
const HILL_HEIGHT = 120;
const CREAM = colors.app;

/** 뭉게구름 (구름 조금): 모양이 보이되 반투명하게 */
function PuffyCloud({ id, x, y, scale, sx, clock, phase }: { id: string; x: number; y: number; scale: number; sx: number; clock: SharedValue<number>; phase: number }) {
  const w = 180 * scale * sx;
  const h = 90 * scale * sx;
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: 14 * Math.sin(2 * Math.PI * (clock.value + phase)) }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: x * sx, top: y, opacity: 0.85 }, style]}>
      <Svg width={w} height={h} viewBox="0 0 180 90">
        <Defs>
          <LinearGradient id={id} x1="0" y1="4" x2="0" y2="86" gradientUnits="userSpaceOnUse">
            <Stop offset="0.45" stopColor="#FFFFFF" />
            <Stop offset="1" stopColor="#E2EAF2" />
          </LinearGradient>
        </Defs>
        <Rect x={10} y={46} width={160} height={40} rx={20} fill={`url(#${id})`} />
        <Circle cx={52} cy={52} r={28} fill={`url(#${id})`} />
        <Circle cx={98} cy={42} r={38} fill={`url(#${id})`} />
        <Circle cx={142} cy={56} r={24} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

/** 네 갈래 반짝이: 커졌다 작아지며 반짝인다 */
function Sparkle({ x, y, size, color, phase, sx, clock }: { x: number; y: number; size: number; color: string; phase: number; sx: number; clock: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const v = wave(clock.value, phase);
    return { opacity: 0.25 + 0.75 * v, transform: [{ scale: 0.7 + 0.3 * v }] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: x * sx, top: y }, style]}>
      <Svg width={size} height={size} viewBox="-8 -8 16 16">
        <Path d="M0,-8 Q1.5,-1.5 8,0 Q1.5,1.5 0,8 Q-1.5,1.5 -8,0 Q-1.5,-1.5 0,-8 Z" fill={color} />
      </Svg>
    </Animated.View>
  );
}

/** 빗줄기 하나: 위에서 장면 아래까지 비스듬히 떨어진다 */
function RainStreak({ x, len, alpha, phase, fall, sx, clock }: { x: number; len: number; alpha: number; phase: number; fall: number; sx: number; clock: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const p = (clock.value + phase) % 1;
    return { transform: [{ translateY: -80 + p * (fall + 80) }, { rotate: '12deg' }] };
  });
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: x * sx,
          top: 0,
          width: 1.5,
          height: len,
          borderRadius: 1,
          backgroundImage: `linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, ${alpha}) 100%)`,
        },
        style,
      ]}
    />
  );
}

/** 언덕 위 물웅덩이 동그라미: 퍼지면서 사라진다 */
function Ripple({ x, bottom, phase, sx, clock }: { x: number; bottom: number; phase: number; sx: number; clock: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const p = (clock.value + phase) % 1;
    return { opacity: 0.9 * (1 - p), transform: [{ scale: 0.3 + 1.2 * p }] };
  });
  return (
    <Animated.View
      style={[
        { position: 'absolute', left: x * sx, bottom, width: 44, height: 12, borderRadius: 22, borderWidth: 1.2, borderColor: 'rgba(255, 255, 255, 0.75)' },
        style,
      ]}
    />
  );
}

/** 흰 나비: 날갯짓하며 작은 원을 그린다 */
function Butterfly({ x, y, phase, sx, clock }: { x: number; y: number; phase: number; sx: number; clock: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const p = (clock.value + phase) % 1;
    return {
      transform: [
        { translateX: 15 * Math.sin(2 * Math.PI * p) + 15 },
        { translateY: -8 * Math.sin(4 * Math.PI * p) },
        { scaleX: 0.55 + 0.45 * Math.abs(Math.cos(10 * Math.PI * p)) },
      ],
    };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: x * sx, top: y }, style]}>
      <Svg width={18} height={14} viewBox="0 0 18 14">
        <Path d="M9 7 C6 0 0 1 2 6 C0 10 6 13 9 8 C12 13 18 10 16 6 C18 1 12 0 9 7Z" fill="rgba(255, 255, 255, 0.92)" />
      </Svg>
    </Animated.View>
  );
}

/** 화창한 날 천천히 도는 햇살 */
function SunRays({ cx, cy, sx, clock }: { cx: number; cy: number; sx: number; clock: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${clock.value * 360}deg` }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: cx * sx - 160, top: cy - 160, width: 320, height: 320 }, style]}>
      {Array.from({ length: 10 }, (_, i) => (
        <View
          key={`ray-${i}`}
          style={{
            position: 'absolute',
            left: 154,
            top: 0,
            width: 12,
            height: 160,
            borderRadius: 6,
            transformOrigin: '50% 100%',
            transform: [{ rotate: `${i * 36}deg` }],
            backgroundImage: 'linear-gradient(180deg, rgba(255, 250, 220, 0) 0%, rgba(255, 250, 220, 0.35) 100%)',
          }}
        />
      ))}
    </Animated.View>
  );
}

/** 언덕: 위가 둥근 넓은 타원. 아래로 갈수록 투명해져 크림 배경에 녹아든다 */
function Hill({ id, colorsTriple, width }: { id: HomeSceneId; colorsTriple: readonly [string, string, string]; width: number }) {
  const [c1, c2, c3] = colorsTriple;
  const gid = `hill-${id}`;
  return (
    <Svg width={width} height={HILL_HEIGHT} style={{ position: 'absolute', left: 0, bottom: 0 }}>
      <Defs>
        <LinearGradient id={gid} x1="0" y1="0" x2="0" y2={HILL_HEIGHT} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={c1} />
          <Stop offset="0.26" stopColor={c2} />
          <Stop offset="0.52" stopColor={c3} />
          <Stop offset="0.84" stopColor={c3} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Ellipse cx={width / 2} cy={HILL_HEIGHT * 1.6} rx={width * 0.74} ry={HILL_HEIGHT * 1.6} fill={`url(#${gid})`} />
    </Svg>
  );
}

/* ── 날씨별 배치 (시안 좌표) ── */

/** 시드가 고정된 빗줄기 28개 (매번 같은 자리) */
const RAIN = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 53) % 410 - 10,
  len: 26 + ((i * 17) % 30),
  alpha: 0.35 + ((i * 7) % 10) / 30,
  phase: ((i * 37) % 100) / 100,
}));
/** 언덕 위 작은 꽃 (x, 장면 아래에서부터 높이, 지름, 색) */
const FLOWERS: readonly [number, number, number, string][] = [
  [70, 82, 6, '#FFFFFF'],
  [92, 66, 4, '#FFF3B0'],
  [300, 86, 6, '#FFFFFF'],
  [322, 70, 4, '#FFD3DE'],
  [262, 58, 4, '#FFFFFF'],
  [124, 52, 3, '#FFFFFF'],
];

function SceneEffects({ id, sx, height, drift, fast, twinkle, spin, flutter }: {
  id: HomeSceneId;
  sx: number;
  height: number;
  drift: SharedValue<number>;
  fast: SharedValue<number>;
  twinkle: SharedValue<number>;
  spin: SharedValue<number>;
  flutter: SharedValue<number>;
}) {
  switch (id) {
    case 'none':
      return (
        <>
          <SoftBlob spec={{ x: 230, y: 250, w: 220, h: 180, rgb: '255, 226, 196', alpha: 0.9 }} sx={sx} />
          <SoftBlob spec={{ x: -40, y: 150, w: 210, h: 40, rgb: '255, 240, 246', alpha: 0.8 }} sx={sx} drift={20} clock={drift} />
          <SoftBlob spec={{ x: 220, y: 206, w: 220, h: 36, rgb: '255, 240, 246', alpha: 0.7 }} sx={sx} drift={-18} clock={drift} phase={0.3} />
          {[[60, 250, 10, 0], [320, 170, 12, 0.3], [40, 340, 8, 0.6], [300, 330, 9, 0.45]].map(([x, y, s, p]) => (
            <Sparkle key={`sp-${x}`} x={x} y={y} size={s} color="#FFFFFF" phase={p} sx={sx} clock={twinkle} />
          ))}
        </>
      );
    case 'rain':
      return (
        <>
          <SoftBlob spec={{ x: -60, y: 120, w: 300, h: 70, rgb: '130, 140, 175', alpha: 0.65 }} sx={sx} drift={22} clock={drift} />
          <SoftBlob spec={{ x: 160, y: 170, w: 300, h: 60, rgb: '140, 148, 182', alpha: 0.55 }} sx={sx} drift={-18} clock={drift} phase={0.3} />
          <SoftBlob spec={{ x: -30, y: 250, w: 240, h: 40, rgb: '150, 158, 190', alpha: 0.45 }} sx={sx} drift={16} clock={drift} phase={0.6} />
          {RAIN.map((r) => (
            <RainStreak key={`rain-${r.x}-${r.phase}`} {...r} fall={height} sx={sx} clock={fast} />
          ))}
        </>
      );
    case 'cloudy':
      return (
        <>
          <SoftBlob spec={{ x: -70, y: 110, w: 300, h: 80, rgb: '255, 255, 255', alpha: 0.7 }} sx={sx} drift={22} clock={drift} />
          <SoftBlob spec={{ x: 170, y: 150, w: 280, h: 70, rgb: '244, 246, 250', alpha: 0.75 }} sx={sx} drift={-20} clock={drift} phase={0.35} />
          <SoftBlob spec={{ x: -20, y: 236, w: 260, h: 50, rgb: '255, 255, 255', alpha: 0.6 }} sx={sx} drift={16} clock={drift} phase={0.15} />
          <SoftBlob spec={{ x: 220, y: 290, w: 220, h: 40, rgb: '255, 255, 255', alpha: 0.55 }} sx={sx} drift={-14} clock={drift} phase={0.55} />
        </>
      );
    case 'partly':
      return (
        <>
          <SoftBlob spec={{ x: 230, y: 40, w: 170, h: 170, rgb: '255, 240, 200', alpha: 0.45 }} sx={sx} />
          <PuffyCloud id="pc1" x={196} y={62} scale={1.1} sx={sx} clock={drift} phase={0} />
          <PuffyCloud id="pc2" x={-40} y={150} scale={0.9} sx={sx} clock={drift} phase={0.3} />
          <PuffyCloud id="pc3" x={250} y={250} scale={0.62} sx={sx} clock={drift} phase={0.55} />
          <PuffyCloud id="pc4" x={-14} y={284} scale={0.55} sx={sx} clock={drift} phase={0.75} />
        </>
      );
    case 'clear':
      return (
        <>
          <SoftBlob spec={{ x: 230, y: 60, w: 200, h: 200, rgb: '255, 246, 214', alpha: 0.95 }} sx={sx} />
          <SoftBlob spec={{ x: -50, y: 236, w: 200, h: 40, rgb: '255, 255, 255', alpha: 0.75 }} sx={sx} drift={20} clock={drift} />
          <SoftBlob spec={{ x: 250, y: 280, w: 220, h: 36, rgb: '255, 255, 255', alpha: 0.7 }} sx={sx} drift={-18} clock={drift} phase={0.4} />
        </>
      );
    case 'sunny':
      return (
        <>
          <SunRays cx={320} cy={110} sx={sx} clock={spin} />
          <SoftBlob spec={{ x: 230, y: 10, w: 200, h: 200, rgb: '255, 244, 200', alpha: 1 }} sx={sx} />
          <SoftBlob spec={{ x: -50, y: 250, w: 190, h: 34, rgb: '255, 255, 255', alpha: 0.7 }} sx={sx} drift={18} clock={drift} />
          {[[52, 240, 12, 0], [330, 250, 10, 0.25], [84, 330, 9, 0.5], [300, 350, 12, 0.75], [190, 160, 8, 0.4]].map(([x, y, s, p]) => (
            <Sparkle key={`sp-${x}`} x={x} y={y} size={s} color="#FFE89A" phase={p} sx={sx} clock={twinkle} />
          ))}
          <Butterfly x={60} y={300} phase={0} sx={sx} clock={flutter} />
          <Butterfly x={296} y={268} phase={0.4} sx={sx} clock={flutter} />
        </>
      );
    default:
      return null;
  }
}

interface HomeSkySceneProps {
  id: HomeSceneId;
  /** 장면 높이 (홈 위쪽 영역 높이를 재서 넘긴다) */
  height: number;
}

export default function HomeSkyScene({ id, height }: HomeSkySceneProps) {
  const { width } = useWindowDimensions();
  const sx = width / DESIGN_WIDTH;
  const scene = HOME_SCENES[id];
  const reduceMotion = useReducedMotion();
  const drift = useLoop(14000, reduceMotion);
  const fast = useLoop(1100, reduceMotion);
  const twinkle = useLoop(2400, reduceMotion);
  const spin = useLoop(40000, reduceMotion);
  const flutter = useLoop(6000, reduceMotion);
  const ripple = useLoop(2000, reduceMotion);

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', left: 0, top: 0, width, height, overflow: 'hidden', backgroundImage: `linear-gradient(180deg, ${scene.sky})`, backgroundColor: CREAM }}
    >
      {/* 그레인: 손으로 그린 질감. 아래쪽은 크림 덮개가 가려 경계가 보이지 않는다 */}
      <Grain width={width} height={height} />
      {height > 0 && (
        <SceneEffects id={id} sx={sx} height={height} drift={drift} fast={fast} twinkle={twinkle} spin={spin} flutter={flutter} />
      )}
      {/* 아래 30% 를 크림으로 덮어 하늘·그레인이 페이지 배경으로 이어지게 */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: height * 0.3,
          backgroundImage: `linear-gradient(180deg, rgba(255, 249, 238, 0) 0%, ${CREAM} 100%)`,
        }}
      />
      <Hill id={id} colorsTriple={scene.hill} width={width} />
      {FLOWERS.map(([x, bottom, d, c]) => (
        <View
          key={`fl-${x}`}
          style={{ position: 'absolute', left: x * sx, bottom, width: d, height: d, borderRadius: d / 2, backgroundColor: c }}
        />
      ))}
      {id === 'rain' &&
        [[70, 96, 0], [290, 84, 0.35], [205, 66, 0.65]].map(([x, bottom, p]) => (
          <Ripple key={`rp-${x}`} x={x} bottom={bottom} phase={p} sx={sx} clock={ripple} />
        ))}
    </View>
  );
}
