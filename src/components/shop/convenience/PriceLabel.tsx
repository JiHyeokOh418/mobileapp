import { Text, View } from 'react-native';

/** 가격표 높이 (SnackShelf 가 선반 턱에 거는 위치를 계산할 때 쓴다) */
export const PRICE_TAG_HEIGHT = 22;

interface PriceLabelProps {
  name: string;
  price: number;
  /** 잠긴 간식이면 가격 대신 "입고 예정 Lv.N" */
  lockedLevel: number | null;
}

/**
 * 선반 턱 앞면에 걸어 둔 종이 가격표: 모서리 없는 흰 종이 한 줄 "붕어빵 20P" + 아래로 드리운 그림자.
 */
export default function PriceLabel({ name, price, lockedLevel }: PriceLabelProps) {
  const locked = lockedLevel !== null;
  return (
    <View className="h-[22px] flex-row items-center gap-1.5 border-t-2 border-cvs-paper-line/70 bg-cvs-paper px-2 ios:shadow-card android:elevation-card">
      <Text numberOfLines={1} className="shrink font-noto-medium text-11 text-ink-sub">
        {locked ? '입고 예정' : name}
      </Text>
      <Text className={locked ? 'font-noto-bold text-12 text-ink-sub' : 'font-noto-bold text-13 text-ink'}>
        {locked ? `Lv.${lockedLevel}` : `${price.toLocaleString('ko-KR')}P`}
      </Text>
    </View>
  );
}
