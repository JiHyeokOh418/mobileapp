import { Image } from 'react-native';

import { weathers, type WeatherId } from '@/constants/mypage';

interface WeatherIconProps {
  id: WeatherId;
  size?: number;
}

/**
 * 마음 날씨 5단계 아이콘 (캘린더 칸·하루 상세 제목 옆).
 * 날씨 고르기·돌아보기와 같은 3D 날씨 아이콘(constants/mypage 의 weathers[].image)을 쓴다
 */
export default function WeatherIcon({ id, size = 20 }: WeatherIconProps) {
  const weather = weathers.find((w) => w.id === id) ?? weathers[0];
  return <Image source={weather.image} resizeMode="contain" style={{ width: size, height: size }} />;
}
