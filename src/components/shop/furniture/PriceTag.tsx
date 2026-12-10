import { Text, View } from 'react-native';

import { cn } from '@/lib/utils';

/** 태그 높이 (FurnitureShowroom 이 터치 영역을 계산할 때 쓴다) */
export const PRICE_TAG_HEIGHT = 22;

interface PriceTagProps {
  price: number;
  /** 잠긴 가구면 가격 대신 "Lv.N 전시 예정" */
  lockedLevel: number | null;
  owned: boolean;
}

/**
 * 가구 발치에 놓인 종이 가격 태그: 크림 종이 + 왼쪽 끈 구멍 + 가격 "300P" (이름은 시트에서 보여 줌).
 * 가진 가구는 가격 위에 빨간 SOLD 띠를 비스듬히 붙인다.
 */
export default function PriceTag({ price, lockedLevel, owned }: PriceTagProps) {
  const locked = lockedLevel !== null;
  return (
    <View className="h-[22px] flex-row items-center gap-1.5 rounded-sm border border-furn-paper-line bg-furn-paper pl-1.5 pr-2 ios:shadow-card android:elevation-card">
      {/* 끈 구멍 */}
      <View className="h-1.5 w-1.5 rounded-full border border-furn-paper-line bg-furn-walnut/25" />
      {locked && <Text className="font-noto-medium text-11 text-ink-sub">전시 예정</Text>}
      <Text className={cn('font-noto-bold', locked ? 'text-12 text-ink-sub' : 'text-13 text-furn-walnut-deep')}>
        {locked ? `Lv.${lockedLevel}` : `${price.toLocaleString('ko-KR')}P`}
      </Text>
      {owned && (
        <View className="absolute -right-2 -top-2.5 rotate-[-10deg] rounded-sm bg-furn-sold px-1.5 py-px">
          <Text className="font-noto-bold text-10 tracking-wider text-on-primary">SOLD</Text>
        </View>
      )}
    </View>
  );
}
