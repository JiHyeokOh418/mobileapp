import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';

import type { WeatherId } from '@/constants/mypage';
import { colors } from '@/theme';

type VectorIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** 마음 날씨 → 벡터 아이콘 (맑아요는 아래 ClearIcon 을 직접 그린다) */
const VECTOR_ICONS: Record<Exclude<WeatherId, 'clear'>, { name: VectorIconName; color: string }> = {
  sunny: { name: 'white-balance-sunny', color: colors['weather-icon-sunny'] },
  partly: { name: 'weather-cloudy', color: colors['weather-icon-partly'] },
  cloudy: { name: 'weather-fog', color: colors['weather-icon-cloudy'] },
  rain: { name: 'weather-pouring', color: colors['weather-icon-rain'] },
};

/* 맑아요: 해를 크게, 구름은 오른쪽 아래에 작게 (24×24 기준 좌표) */
const SUN = { cx: 10.5, cy: 10.5, r: 4.4, rayFrom: 6.8, rayTo: 8.8 };
const RAY_ANGLES = Array.from({ length: 8 }, (_, i) => (Math.PI * 2 * i) / 8);
const CLOUD_PATH = 'M3 10 H11.5 A3 3 0 0 0 11.5 4 A4 4 0 0 0 4 4.6 A2.7 2.7 0 0 0 3 10 Z';
const CLOUD_SCALE = 0.78;

function ClearIcon({ size }: { size: number }) {
  const color = colors['weather-icon-clear'];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={SUN.cx} cy={SUN.cy} r={SUN.r} fill={color} />
      {RAY_ANGLES.map((a) => (
        <Line
          key={a}
          x1={SUN.cx + SUN.rayFrom * Math.cos(a)}
          y1={SUN.cy + SUN.rayFrom * Math.sin(a)}
          x2={SUN.cx + SUN.rayTo * Math.cos(a)}
          y2={SUN.cy + SUN.rayTo * Math.sin(a)}
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
        />
      ))}
      <G transform={`translate(9.6 12.3) scale(${CLOUD_SCALE})`}>
        {/* 흰 테두리로 뒤의 햇살을 가려 구름과 해 사이에 틈을 만든다 */}
        <Path d={CLOUD_PATH} fill={colors.surface} stroke={colors.surface} strokeWidth={4 / CLOUD_SCALE} strokeLinejoin="round" />
        <Path d={CLOUD_PATH} fill={colors.surface} stroke={color} strokeWidth={2 / CLOUD_SCALE} strokeLinejoin="round" />
      </G>
    </Svg>
  );
}

interface WeatherIconProps {
  id: WeatherId;
  size?: number;
}

/** 마음 날씨 5단계 아이콘 (캘린더 칸·하루 상세 제목 옆). 흰 배경 위에 쓰는 것을 기준으로 그렸다 */
export default function WeatherIcon({ id, size = 20 }: WeatherIconProps) {
  if (id === 'clear') return <ClearIcon size={size} />;
  const icon = VECTOR_ICONS[id];
  return <MaterialCommunityIcons name={icon.name} size={size} color={icon.color} />;
}
