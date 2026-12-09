import { Text, View } from 'react-native';

import { colors } from '@/theme';

/** 안쪽 갈색 그라데이션 (className 으로 줄 수 없어 RN 내장 backgroundImage 로 전달) */
const PLATE_GRADIENT = `linear-gradient(180deg, ${colors['room-plate-top']} 0%, ${colors['room-plate-bottom']} 100%)`;
const PLATE_SHADOW = '0px 2px 3px rgba(0, 0, 0, 0.3)';

interface NamePlateProps {
  text: string;
  /** 'sm' = 돌봄 타일 이름표, 'md' = 서랍·시트 제목 */
  size?: 'sm' | 'md';
}

/** 이중 테두리 갈색 이름표 (레퍼런스: 짙은 바깥 테두리 + 연한 안쪽 선 + 크림색 글자) */
export default function NamePlate({ text, size = 'sm' }: NamePlateProps) {
  const md = size === 'md';
  return (
    <View className="rounded-xl bg-room-plate-outer p-0.5" style={{ boxShadow: PLATE_SHADOW }}>
      <View
        className={md ? 'rounded-[11px] border-[1.5px] border-room-plate-line px-4 py-0.5' : 'rounded-[10px] border-[1.5px] border-room-plate-line px-[9px]'}
        style={{ backgroundImage: PLATE_GRADIENT }}
      >
        <Text numberOfLines={1} className={md ? 'font-noto-bold text-14 text-room-plate-text' : 'font-noto-bold text-11 text-room-plate-text'}>
          {text}
        </Text>
      </View>
    </View>
  );
}
