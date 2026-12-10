import type { ReactNode } from 'react';
import { View } from 'react-native';

import RoomIcon, { type RoomIconName } from '@/components/myroom/RoomIcon';
import { PILL_STYLE } from '@/components/myroom/woodStyles';

/** 아이콘이 알약 왼쪽 밖으로 튀어나오는 만큼 */
const ICON_OVERHANG = 18;
const ICON_SIZE = 42;

interface HudPillProps {
  icon: RoomIconName;
  /** 알약 너비 (튀어나온 아이콘 제외) */
  width: number;
  accessibilityLabel: string;
  children: ReactNode;
}

/** 마이룸 위쪽 알약 (레퍼런스: 큰 아이콘이 왼쪽 밖으로 튀어나온 크림색 알약). 레벨·포인트·마음이 상태가 함께 쓴다 */
export default function HudPill({ icon, width, accessibilityLabel, children }: HudPillProps) {
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      className="h-[30px] justify-center"
      style={{ width, marginLeft: ICON_OVERHANG }}
    >
      <View
        className="h-[30px] flex-row items-center rounded-full border-2 border-room-pill-line pl-[30px] pr-3"
        style={PILL_STYLE}
      >
        {children}
      </View>
      <View className="absolute" style={{ left: -ICON_OVERHANG, top: (30 - ICON_SIZE) / 2 }}>
        <RoomIcon name={icon} size={ICON_SIZE} />
      </View>
    </View>
  );
}
