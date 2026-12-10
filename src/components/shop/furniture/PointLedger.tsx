import { Pressable, Text, View } from 'react-native';

interface PointLedgerProps {
  /** 보유 포인트 (불러오는 중이면 null) */
  points: number | null;
  /** 누르면 포인트 내역 */
  onPress: () => void;
}

/** 카운터 위 장부 카드 모양 포인트 잔액 (크림 종이 + 월넛 책등) */
export default function PointLedger({ points, onPress }: PointLedgerProps) {
  const label = points === null ? '----P' : `${points.toLocaleString('ko-KR')}P`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`보유 포인트 ${points === null ? '불러오는 중' : label}`}
      accessibilityHint="포인트 내역을 열어요"
      onPress={onPress}
      className="flex-row overflow-hidden rounded-md bg-furn-paper active:opacity-80 ios:shadow-card android:elevation-card"
    >
      {/* 장부 책등 */}
      <View className="w-2 bg-furn-walnut" />
      <View className="min-w-[96px] border-y border-r border-furn-paper-line px-2.5 py-1">
        <Text className="font-noto-medium text-10 text-furn-walnut">내 장부</Text>
        <Text numberOfLines={1} className="text-right font-noto-bold text-17 text-furn-walnut-deep">
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
