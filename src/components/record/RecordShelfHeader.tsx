import { Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import RoundIconButton from '@/components/layout/RoundIconButton';
import type { RecordBookId } from '@/constants/record';
import { colors } from '@/theme';

/** 책등 (시안 92% 크기): 너비·높이·기울기(도)를 조금씩 다르게. 기울기는 아래 왼쪽 모서리 기준 */
const SPINES: { id: RecordBookId; label: string; width: number; height: number; tilt: number; fontSize: number }[] = [
  { id: 'mood', label: 'MOOD', width: 35, height: 116, tilt: -3, fontSize: 12 },
  { id: 'sleep', label: 'SLEEP', width: 31, height: 134, tilt: 0, fontSize: 11 },
  { id: 'diary', label: 'DIARY', width: 37, height: 123, tilt: 0, fontSize: 12 },
  { id: 'calendar', label: 'CALENDAR', width: 31, height: 114, tilt: 8, fontSize: 10 },
];

const SPINE_COLORS: Record<RecordBookId, { cover: string; ink: string }> = {
  mood: { cover: colors['book-mood'], ink: colors['book-mood-ink'] },
  sleep: { cover: colors['book-sleep'], ink: colors['book-sleep-ink'] },
  diary: { cover: colors['book-diary'], ink: colors['book-diary-ink'] },
  calendar: { cover: colors['book-calendar'], ink: colors['book-calendar-ink'] },
};

/** 해의 빛살 8개 (가운데 10,10 에서 6~8.5 사이) */
const SUN_RAYS = Array.from({ length: 8 }, (_, i) => {
  const angle = (i * 45 * Math.PI) / 180;
  return {
    key: `ray-${i}`,
    x1: 10 + 6 * Math.cos(angle),
    y1: 10 + 6 * Math.sin(angle),
    x2: 10 + 8.5 * Math.cos(angle),
    y2: 10 + 8.5 * Math.sin(angle),
  };
});

/** 책등 위쪽 가는 선 그림: 해 / 달 / 연필 (캘린더는 얼굴이 대신 들어간다) */
function SpineIcon({ id, color }: { id: RecordBookId; color: string }) {
  if (id === 'mood') {
    return (
      <Svg width={16} height={16} viewBox="0 0 20 20" fill="none" stroke={color} strokeWidth={1.4} strokeLinecap="round">
        <Circle cx={10} cy={10} r={3.6} />
        {SUN_RAYS.map((ray) => (
          <Line key={ray.key} x1={ray.x1} y1={ray.y1} x2={ray.x2} y2={ray.y2} />
        ))}
      </Svg>
    );
  }
  if (id === 'sleep') {
    return (
      <Svg width={16} height={16} viewBox="0 0 20 20" fill="none" stroke={color} strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round">
        <Path d="M12.5 3.2A7 7 0 1 0 16.8 13 5.6 5.6 0 0 1 12.5 3.2Z" />
        <Path d="M15.5 3.5v2.4M14.3 4.7h2.4" />
      </Svg>
    );
  }
  if (id === 'diary') {
    return (
      <Svg width={16} height={19} viewBox="0 0 20 24" fill="none" stroke={color} strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round">
        <Path d="M8 3h4v14l-2 3.5L8 17Z" />
        <Path d="M8 6h4M8 17h4" />
      </Svg>
    );
  }
  return null;
}

/** 캘린더 책 위로 빼꼼 나온 얼굴 (흰 반원 + 눈 두 개, 눈은 책 표지색) */
function SpineFace({ eyeColor }: { eyeColor: string }) {
  return (
    <Svg width={22} height={13} viewBox="0 0 24 14">
      <Path d="M2 14V8a10 8 0 0 1 20 0v6Z" fill={colors.surface} />
      <Circle cx={9} cy={8} r={1.6} fill={eyeColor} />
      <Circle cx={15} cy={8} r={1.6} fill={eyeColor} />
    </Svg>
  );
}

/** 책 한 권. 세로 제목은 책 높이만큼 넓은 칸을 -90도 돌려 세워서, 좁은 책등에서도 글자가 줄바꿈되지 않게 한다 */
function Spine({ id, label, width, height, tilt, fontSize }: (typeof SPINES)[number]) {
  const { cover, ink } = SPINE_COLORS[id];
  const hasFace = id === 'calendar';
  // 제목 가운데 높이: 위쪽 그림 아래. 얼굴이 있는 책은 얼굴을 피해 조금 더 아래로
  const titleCenterY = height * (hasFace ? 0.57 : 0.46);

  return (
    // 기울기 기준점은 className 으로 줄 수 없어서 style 로 준다
    <View style={{ width, height, backgroundColor: cover, transform: [{ rotate: `${tilt}deg` }], transformOrigin: 'bottom left' }}>
      <View className={hasFace ? 'absolute inset-x-0 top-0 items-center' : 'absolute inset-x-0 top-2.5 items-center'}>
        {hasFace ? <SpineFace eyeColor={cover} /> : <SpineIcon id={id} color={ink} />}
      </View>
      <View
        className="absolute items-center justify-center"
        style={{
          width: height,
          height: width,
          left: (width - height) / 2,
          top: titleCenterY - width / 2,
          transform: [{ rotate: '-90deg' }],
        }}
      >
        <Text numberOfLines={1} className="font-noto-bold" style={{ color: ink, fontSize, letterSpacing: 2 }}>
          {label}
        </Text>
      </View>
    </View>
  );
}

/** 책 사이 얇은 띠 책 */
function Band({ color, height, tilt }: { color: string; height: number; tilt: number }) {
  return <View style={{ width: 6, height, backgroundColor: color, transform: [{ rotate: `${tilt}deg` }], transformOrigin: 'bottom left' }} />;
}

interface RecordShelfHeaderProps {
  /** "12월 9일 (수)" */
  dateText: string;
  doneCount: number;
  totalCount: number;
  onPressBack: () => void;
}

/** 기록 탭 윗부분 (책등 선반): 뒤로가기·날짜 + "MY RECORDS / 마음이의 기록장" 제목·오늘 기록 수 + 책등 선반 */
export default function RecordShelfHeader({ dateText, doneCount, totalCount, onPressBack }: RecordShelfHeaderProps) {
  return (
    <View>
      <View className="h-12 flex-row items-center justify-between">
        <RoundIconButton icon="chevron-back" accessibilityLabel="뒤로가기" onPress={onPressBack} />
        <View className="h-[30px] justify-center rounded-full bg-surface px-3">
          <Text className="font-noto-bold text-12 text-record-ink">{dateText}</Text>
        </View>
      </View>

      <View className="mt-1.5 flex-row items-end justify-between">
        <View className="pb-[22px]">
          {/* 큰 제목: 글자 크기 토큰이 22까지라 30은 값을 직접 쓴다 */}
          <Text className="font-noto-bold text-[30px] leading-[33px] tracking-wide text-record-ink" accessibilityRole="header">
            {'MY\nRECORDS'}
          </Text>
          <Text className="mt-2 font-noto-bold text-17 text-ink" numberOfLines={1}>
            마음이의 기록장
          </Text>
          <Text className="mt-1.5 font-noto text-12 text-ink-sub">
            오늘 기록{' '}
            <Text className="font-noto-bold text-accent-blue">
              {doneCount} / {totalCount}
            </Text>
          </Text>
        </View>

        {/* 책등: 띠(핑크) · 기분 · 수면 · 일기 · 띠(라임) · 캘린더 */}
        <View className="flex-row items-end gap-[3px] pr-1" accessible={false} importantForAccessibility="no-hide-descendants">
          <Band color={colors['record-band-pink']} height={92} tilt={-4} />
          <Spine {...SPINES[0]} />
          <Spine {...SPINES[1]} />
          <Spine {...SPINES[2]} />
          <Band color={colors['record-band-lime']} height={99} tilt={3} />
          <Spine {...SPINES[3]} />
        </View>
      </View>

      {/* 책이 서는 바닥 선 (선반 판 대신) */}
      <View className="-mx-4 h-px bg-record-shelf" />
    </View>
  );
}
