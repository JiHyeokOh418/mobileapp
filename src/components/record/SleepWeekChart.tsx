import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { formatDuration } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

/** 그래프 높이 · 세로 눈금 범위 (4~10시간) · 권장 범위 (7~9시간) */
const CHART_HEIGHT = 130;
const MIN_HOURS = 4;
const MAX_HOURS = 10;
const GOOD_FROM = 7;
const GOOD_TO = 9;
/** 수면 노트 색 (곡선 · 점 · 권장 띠) */
const LINE = '#8EAEDF';
const STRONG = '#4E78BE';
const BAND = '#EEF4FC';

interface SleepBar {
  key: string;
  label: string;
  minutes: number | null;
  isToday: boolean;
}

/** 점들을 지나는 부드러운 곡선 (가로 가운데에서 꺾이는 베지어) */
function smoothPath(points: { x: number; y: number }[]) {
  return points.reduce((d, p, i) => {
    if (i === 0) return `M${p.x},${p.y}`;
    const prev = points[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `${d} C${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
  }, '');
}

/**
 * 이번 주 수면 그래프 (시안 C · 부드러운 곡선): 잔 시간을 잇는 곡선 + 아래로 번지는 색 + 권장 7~9시간 띠.
 * 오늘 값은 말풍선으로, 기록 없는 날은 바닥에 작은 점으로 보여 준다
 */
export default function SleepWeekChart({ bars }: { bars: SleepBar[] }) {
  const [width, setWidth] = useState(0);
  const step = width / bars.length;
  const xAt = (i: number) => step * (i + 0.5);
  const yAt = (minutes: number) => {
    const hours = Math.min(MAX_HOURS, Math.max(MIN_HOURS, minutes / 60));
    return CHART_HEIGHT - ((hours - MIN_HOURS) / (MAX_HOURS - MIN_HOURS)) * CHART_HEIGHT;
  };

  const points = bars.flatMap((bar, i) => (bar.minutes == null ? [] : [{ x: xAt(i), y: yAt(bar.minutes), bar }]));
  const line = points.length > 1 ? smoothPath(points) : '';
  const area = line ? `${line} L${points[points.length - 1].x},${CHART_HEIGHT} L${points[0].x},${CHART_HEIGHT} Z` : '';
  const today = points.find((p) => p.bar.isToday);
  const bandTop = yAt(GOOD_TO * 60);
  const bandBottom = yAt(GOOD_FROM * 60);

  return (
    <View>
      <View className="mt-2" style={{ height: CHART_HEIGHT }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <Svg width={width} height={CHART_HEIGHT}>
            <Defs>
              <LinearGradient id="sleepArea" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={LINE} stopOpacity={0.45} />
                <Stop offset="1" stopColor={LINE} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            {/* 권장 수면 범위 */}
            <Rect x={0} y={bandTop} width={width} height={bandBottom - bandTop} rx={8} fill={BAND} />
            <SvgText x={6} y={bandTop + 12} fontSize={10} fill={LINE}>
              권장 7~9시간
            </SvgText>
            {area ? <Path d={area} fill="url(#sleepArea)" /> : null}
            {line ? <Path d={line} fill="none" stroke={LINE} strokeWidth={2.5} strokeLinecap="round" /> : null}
            {points.map((p) => (
              <Circle
                key={p.bar.key}
                cx={p.x}
                cy={p.y}
                r={p.bar.isToday ? 6 : 4}
                fill={p.bar.isToday ? STRONG : colors.surface}
                stroke={STRONG}
                strokeWidth={2}
              />
            ))}
            {/* 기록 없는 날: 바닥에 작은 점 */}
            {bars.map((bar, i) =>
              bar.minutes == null ? <Circle key={bar.key} cx={xAt(i)} cy={CHART_HEIGHT - 6} r={3} fill={colors.line} /> : null,
            )}
          </Svg>
        )}
        {/* 오늘 값 말풍선 */}
        {today && (
          <View className="absolute items-center" style={{ left: today.x - 50, top: today.y - 34, width: 100 }} pointerEvents="none">
            <View className="rounded-[10px] px-2 py-[3px]" style={{ backgroundColor: STRONG }}>
              <Text className="font-noto-bold text-11 text-on-primary">{formatDuration(today.bar.minutes!)}</Text>
            </View>
          </View>
        )}
      </View>

      <View className="mt-2 flex-row">
        {bars.map((bar) => (
          <Text
            key={bar.key}
            className={cn(
              'flex-1 text-center text-12',
              bar.isToday ? 'font-noto-bold text-book-sleep-ink' : bar.minutes == null ? 'font-noto text-ink-faint' : 'font-noto text-ink-sub',
            )}
            accessible
            accessibilityLabel={`${bar.label}요일 ${bar.minutes == null ? '기록 없음' : formatDuration(bar.minutes)}`}
          >
            {bar.label}
          </Text>
        ))}
      </View>
    </View>
  );
}
