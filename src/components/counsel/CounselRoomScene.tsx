import { View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, type SharedValue } from 'react-native-reanimated';
import Svg, { Ellipse } from 'react-native-svg';

import { DESIGN_WIDTH, Grain, SoftBlob, useLoop, wave } from '@/components/scene/sceneParts';
import { COUNSEL_ROOMS, type CounselRoomTime } from '@/constants/counselRoom';

/**
 * AI 상담 위쪽 방 장면: 크림 벽과 나무 바닥, 아치 창문(창밖은 시간대 하늘), 커튼, 화분, 스탠드, 러그.
 * 시안(폭 390, 높이 576, 상태바 54 포함) 좌표를 옮겼다.
 * - 창문·커튼은 위(상태바 아래)에서부터, 바닥에 놓인 것(러그·화분·스탠드)은 장면 아래에서부터 잰다
 * - 창문·커튼·러그는 화면 가운데에 맞추고, 화분·스탠드는 양 끝에 붙인다
 * 장식이라 터치·화면 읽기에서 빼고, 동작 줄이기 설정이면 모두 멈춘다
 */

const WINDOW_W = 200;
const WINDOW_H = 230;
/** 창틀 두께 (창 안쪽 그림은 184×214) */
const FRAME = 8;
/** 시안의 상태바 높이: 위에서부터 재는 좌표에서 빼고 실제 상태바 높이를 더한다 */
const DESIGN_TOP_INSET = 54;
const FRAME_COLOR = '#FFF8EE';

/** 밤하늘 별 12개 (창 안쪽 좌표) */
const STARS = Array.from({ length: 12 }, (_, i) => ({ x: 8 + ((i * 47) % 162), y: 10 + ((i * 29) % 130), d: i % 3 === 0 ? 3 : 2, phase: (i * 0.17) % 1 }));

function Star({ x, y, d, phase, clock }: { x: number; y: number; d: number; phase: number; clock: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: 0.25 + 0.75 * wave(clock.value, phase) }));
  return <Animated.View style={[{ position: 'absolute', left: x, top: y, width: d, height: d, borderRadius: d / 2, backgroundColor: '#FFF6D8' }, style]} />;
}

/** 스탠드 불빛: 천천히 숨 쉬듯 밝아졌다 어두워진다 */
function LampGlow({ left, bottom, alpha, clock }: { left: number; bottom: number; alpha: number; clock: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: 0.8 + 0.2 * wave(clock.value) }));
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left,
          bottom,
          width: 200,
          height: 200,
          borderRadius: 100,
          backgroundImage: `radial-gradient(circle, rgba(255, 214, 150, ${alpha}) 0%, rgba(255, 214, 150, 0) 70%)`,
        },
        style,
      ]}
    />
  );
}

/** 창밖: 시간대 하늘 + 해·구름·노을·달과 별 + 먼 언덕 */
function WindowView({ time, drift, twinkle }: { time: CounselRoomTime; drift: SharedValue<number>; twinkle: SharedValue<number> }) {
  const room = COUNSEL_ROOMS[time];
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundImage: `linear-gradient(180deg, ${room.sky})` }}>
      {time === 'morning' && (
        <>
          <SoftBlob spec={{ x: 110, y: 150, w: 90, h: 90, rgb: '255, 232, 190', alpha: 0.95 }} sx={1} />
          <SoftBlob spec={{ x: -20, y: 170, w: 140, h: 24, rgb: '255, 255, 255', alpha: 0.6 }} sx={1} />
        </>
      )}
      {time === 'lunch' && (
        <>
          <SoftBlob spec={{ x: 20, y: 40, w: 90, h: 26, rgb: '255, 255, 255', alpha: 0.85 }} sx={1} drift={12} clock={drift} />
          <SoftBlob spec={{ x: 100, y: 80, w: 80, h: 22, rgb: '255, 255, 255', alpha: 0.75 }} sx={1} drift={-10} clock={drift} phase={0.4} />
        </>
      )}
      {time === 'evening' && (
        <>
          <SoftBlob spec={{ x: 60, y: 140, w: 120, h: 90, rgb: '255, 200, 140', alpha: 0.95 }} sx={1} />
          <SoftBlob spec={{ x: -10, y: 90, w: 120, h: 20, rgb: '255, 220, 220', alpha: 0.55 }} sx={1} />
        </>
      )}
      {time === 'night' && (
        <>
          <SoftBlob spec={{ x: 100, y: 8, w: 70, h: 70, rgb: '244, 233, 190', alpha: 0.45 }} sx={1} />
          <View style={{ position: 'absolute', left: 118, top: 26, width: 34, height: 34, borderRadius: 17, backgroundImage: 'radial-gradient(circle at 40% 40%, #FFF8DC 0%, #F2E3AE 100%)' }} />
          {STARS.map((s) => (
            <Star key={`star-${s.x}-${s.y}`} {...s} clock={twinkle} />
          ))}
        </>
      )}
      <SoftBlob spec={{ x: -40, y: 165, w: 140, h: 70, rgb: room.hill, alpha: 1 }} sx={1} />
      <SoftBlob spec={{ x: 60, y: 175, w: 160, h: 70, rgb: room.hill, alpha: 0.85 }} sx={1} />
      {/* 창살: 세로 하나, 가로 하나 */}
      <View style={{ position: 'absolute', left: 90, top: 0, bottom: 0, width: 4, backgroundColor: FRAME_COLOR }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: 118, height: 4, backgroundColor: FRAME_COLOR }} />
    </View>
  );
}

interface CounselRoomSceneProps {
  time: CounselRoomTime;
  /** 장면 높이 (위쪽 영역 높이를 재서 넘긴다) */
  height: number;
  /** 상태바 높이 */
  topInset: number;
}

export default function CounselRoomScene({ time, height, topInset }: CounselRoomSceneProps) {
  const { width } = useWindowDimensions();
  const sx = width / DESIGN_WIDTH;
  const room = COUNSEL_ROOMS[time];
  const [curtainA, curtainB] = room.curtain;
  const reduceMotion = useReducedMotion();
  const drift = useLoop(12000, reduceMotion);
  const twinkle = useLoop(2400, reduceMotion);
  const glow = useLoop(4000, reduceMotion);

  /** 위에서부터 재는 시안 좌표 → 실제 좌표 */
  const fromTop = (y: number) => topInset + y - DESIGN_TOP_INSET;
  const windowLeft = (width - WINDOW_W) / 2;
  const curtain = (left: number) => ({
    position: 'absolute' as const,
    left,
    top: fromTop(108),
    width: 48,
    height: 262,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    opacity: 0.95,
    backgroundImage: `linear-gradient(90deg, ${curtainA} 0%, ${curtainB} 25%, ${curtainA} 50%, ${curtainB} 75%, ${curtainA} 100%)`,
  });

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', left: 0, top: 0, width, height, overflow: 'hidden', backgroundImage: `linear-gradient(180deg, ${room.room})` }}
    >
      <Grain width={width} height={height} opacity={0.2} />
      {/* 벽과 바닥이 만나는 곳의 옅은 그림자 */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: height * 0.66 - 6,
          height: 12,
          backgroundImage: 'linear-gradient(180deg, rgba(160, 120, 80, 0) 0%, rgba(160, 120, 80, 0.16) 50%, rgba(160, 120, 80, 0) 100%)',
        }}
      />

      {/* 창문 + 창턱 */}
      <View
        style={{
          position: 'absolute',
          left: windowLeft,
          top: fromTop(128),
          width: WINDOW_W,
          height: WINDOW_H,
          borderWidth: FRAME,
          borderColor: FRAME_COLOR,
          borderTopLeftRadius: WINDOW_W / 2,
          borderTopRightRadius: WINDOW_W / 2,
          borderBottomLeftRadius: 14,
          borderBottomRightRadius: 14,
          overflow: 'hidden',
          boxShadow: '0 10px 26px rgba(120, 90, 60, 0.16)',
        }}
      >
        <WindowView time={time} drift={drift} twinkle={twinkle} />
      </View>
      <View
        style={{
          position: 'absolute',
          left: windowLeft - 11,
          top: fromTop(352),
          width: WINDOW_W + 22,
          height: 10,
          borderRadius: 4,
          backgroundColor: '#F3E6D6',
          boxShadow: '0 4px 8px rgba(120, 90, 60, 0.12)',
        }}
      />

      {/* 커튼 봉 + 양쪽 커튼 */}
      <View style={{ position: 'absolute', left: windowLeft - 47, top: fromTop(104), width: WINDOW_W + 94, height: 5, borderRadius: 3, backgroundColor: '#D2B896' }} />
      <View style={curtain(windowLeft - 37)} />
      <View style={curtain(windowLeft + 191)} />

      {/* 창으로 들어와 바닥에 비친 빛 */}
      <SoftBlob
        spec={{ x: 118, y: 0, w: 190, h: 96, rgb: room.windowLight[0], alpha: room.windowLight[1] }}
        sx={sx}
        bottom={84}
        rotate={-8}
      />

      {/* 스탠드 (오른쪽 끝) */}
      <LampGlow left={246 * sx} bottom={256} alpha={room.lamp} clock={glow} />
      <View style={{ position: 'absolute', left: 344 * sx, bottom: 106, width: 3, height: 236, borderRadius: 2, backgroundColor: '#C9B497' }} />
      <View
        style={{
          position: 'absolute',
          left: 318 * sx,
          bottom: 334,
          width: 56,
          height: 36,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          borderBottomLeftRadius: 22,
          borderBottomRightRadius: 22,
          backgroundImage: 'linear-gradient(180deg, #FBEBD0 0%, #F2D9B2 100%)',
        }}
      />
      <View style={{ position: 'absolute', left: 332 * sx, bottom: 102, width: 30, height: 8, borderRadius: 4, backgroundColor: '#BFA683' }} />

      {/* 화분 (왼쪽 끝): 잎과 화분 모두 배경처럼 뿌옇게 */}
      <SoftBlob spec={{ x: 24, y: 0, w: 34, h: 70, rgb: '169, 201, 154', alpha: 0.95 }} sx={sx} bottom={190} rotate={-18} />
      <SoftBlob spec={{ x: 46, y: 0, w: 34, h: 78, rgb: '181, 211, 165', alpha: 0.95 }} sx={sx} bottom={194} rotate={8} />
      <SoftBlob spec={{ x: 8, y: 0, w: 32, h: 56, rgb: '157, 191, 142', alpha: 0.9 }} sx={sx} bottom={176} rotate={-38} />
      <SoftBlob spec={{ x: 60, y: 0, w: 30, h: 54, rgb: '163, 197, 149', alpha: 0.9 }} sx={sx} bottom={182} rotate={30} />
      <SoftBlob spec={{ x: 14, y: 0, w: 72, h: 14, rgb: '120, 80, 50', alpha: 0.12 }} sx={sx} bottom={142} />
      <View
        style={{
          position: 'absolute',
          left: 22 * sx,
          bottom: 146,
          width: 54,
          height: 48,
          opacity: 0.85,
          borderTopLeftRadius: 8,
          borderTopRightRadius: 8,
          borderBottomLeftRadius: 18,
          borderBottomRightRadius: 18,
          backgroundImage: 'linear-gradient(180deg, #E5C2A4 0%, #D8AE8E 100%)',
        }}
      />

      {/* 러그 + 마음이 발밑 그림자 (가운데) */}
      <Svg width={266} height={54} style={{ position: 'absolute', left: (width - 266) / 2, bottom: 76 }}>
        <Ellipse cx={133} cy={27} rx={133} ry={27} fill="#F1D2C4" />
        <Ellipse cx={133} cy={23} rx={109} ry={20} fill="#F7E2D8" />
      </Svg>
      <SoftBlob spec={{ x: 132, y: 0, w: 126, h: 16, rgb: '90, 60, 40', alpha: 0.22 }} sx={sx} bottom={104} />
    </View>
  );
}
