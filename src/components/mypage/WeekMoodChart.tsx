import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { cn } from '@/lib/utils';
import { weathers, type WeatherId } from '@/constants/mypage';
import { colors } from '@/theme';

const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'];

/** 위(화창) → 아래(비) 순서. 인덱스가 세로 단계가 된다 */
const LEVELS: WeatherId[] = ['sunny', 'clear', 'partly', 'cloudy', 'rain'];
/** 가로 기준선: 맑음(화창) / 구름(구름 조금) / 비 */
const GRID = [
  { label: '맑음', level: 0 },
  { label: '구름', level: 2 },
  { label: '비', level: 4 },
];

const LABEL_W = 36; // 왼쪽 단계 라벨 영역 (PNG 기준)
const FIRST_X = 19; // 라벨 영역 뒤 첫 점까지
const LAST_PAD = 20; // 마지막 점 뒤 여백 (오늘 큰 원이 잘리지 않게)
const TOP = 12; // 첫 기준선 y (그래프 위 빈 공간 최소화)
const STEP = 30; // 단계 하나당 높이
const PLOT_H = TOP + STEP * 4;
const HEIGHT = PLOT_H + 32; // 요일 라벨 포함

interface WeekMoodChartProps {
  /** 월~일 7칸, 기록 없는 날은 null */
  days: (WeatherId | null)[];
  /** 오늘 인덱스 (큰 원 + 파란 요일) */
  todayIndex: number;
}

/** 09 마음 흐름 꺾은선 그래프. 기록 없는 날은 앞뒤 기록을 회색 점선으로 잇는다 */
export default function WeekMoodChart({ days, todayIndex }: WeekMoodChartProps) {
  const [width, setWidth] = useState(0);
  const step = (width - LABEL_W - FIRST_X - LAST_PAD) / 6;
  const xOf = (i: number) => LABEL_W + FIRST_X + i * step;
  const yOf = (w: WeatherId) => TOP + LEVELS.indexOf(w) * STEP;

  const points = days.flatMap((w, i) => (w ? [{ i, w, x: xOf(i), y: yOf(w) }] : []));
  // 이웃한 날끼리는 실선, 사이에 빈 날이 있으면 점선
  const segments = points.slice(1).map((p, k) => ({ from: points[k], to: p, dashed: p.i - points[k].i > 1 }));
  const colorOf = (w: WeatherId) => colors[weathers.find((x) => x.id === w)!.colorKey];

  return (
    <View
      style={{ height: HEIGHT }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="image"
      accessibilityLabel={`주간 마음 흐름: ${days
        .map((w, i) => `${DAY_LABELS[i]} ${w ? weathers.find((x) => x.id === w)!.label : '기록 없음'}`)
        .join(', ')}`}
    >
      {width > 0 && (
        <Svg width={width} height={PLOT_H + 10} style={{ position: 'absolute' }}>
          {GRID.map((g) => (
            <Line
              key={g.label}
              x1={LABEL_W}
              x2={width}
              y1={TOP + g.level * STEP}
              y2={TOP + g.level * STEP}
              stroke={colors.divider}
              strokeWidth={1}
            />
          ))}
          {segments.map(({ from, to, dashed }) =>
            dashed ? (
              <Line
                key={from.i}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={colors['ink-faint']}
                strokeWidth={2}
                strokeDasharray="4 4"
              />
            ) : (
              <Polyline
                key={from.i}
                points={`${from.x},${from.y} ${to.x},${to.y}`}
                fill="none"
                stroke={colors.primary}
                strokeWidth={2.2}
                strokeLinejoin="round"
              />
            ),
          )}
          {points.map((p) =>
            p.i === todayIndex ? (
              <Circle key={p.i} cx={p.x} cy={p.y} r={7} fill={colorOf(p.w)} stroke={colors.primary} strokeWidth={2.2} />
            ) : (
              <Circle
                key={p.i}
                cx={p.x}
                cy={p.y}
                r={4.5}
                fill={colorOf(p.w)}
                stroke={colors.surface}
                strokeWidth={1.5}
              />
            ),
          )}
        </Svg>
      )}

      {GRID.map((g) => (
        <Text
          key={g.label}
          className="absolute left-0 font-noto text-12 text-ink-sub"
          style={{ top: TOP + g.level * STEP - 8 }}
        >
          {g.label}
        </Text>
      ))}

      {width > 0 &&
        DAY_LABELS.map((d, i) => (
          <Text
            key={d}
            className={cn(
              'absolute w-5 text-center text-12',
              i === todayIndex
                ? 'font-noto-bold text-primary'
                : days[i]
                  ? 'font-noto text-ink-sub'
                  : 'font-noto text-ink-faint',
            )}
            style={{ top: PLOT_H + 14, left: xOf(i) - 10 }}
          >
            {d}
          </Text>
        ))}
    </View>
  );
}
