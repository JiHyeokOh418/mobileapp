import { Pressable, Text, View } from 'react-native';

import IconSlot from '@/components/shop/IconSlot';
import { formatPoint } from '@/components/shop/shopItemView';

interface PointBalanceCardProps {
  /** 로딩 중이면 null */
  points: number | null;
  onPressHistory: () => void;
}

/** 파란 "내 포인트" 카드: 라벨 + 코인 + 잔액 / 오른쪽 포인트 내역 버튼 */
export default function PointBalanceCard({ points, onPressHistory }: PointBalanceCardProps) {
  return (
    <View className="h-[76px] flex-row items-center justify-between rounded-card-lg bg-primary px-4">
      <View accessible accessibilityLabel={points === null ? '내 포인트 불러오는 중' : `내 포인트 ${formatPoint(points)}`}>
        <Text className="font-noto text-11 text-on-primary">내 포인트</Text>
        <View className="mt-1 flex-row items-center gap-2">
          <IconSlot className="h-5 w-5" />
          <Text className="font-noto-bold text-20 text-on-primary">{points === null ? '-' : formatPoint(points)}</Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="포인트 내역 보기"
        onPress={onPressHistory}
        hitSlop={8}
        className="h-[30px] justify-center rounded-full bg-surface px-3 active:opacity-80"
      >
        <Text className="font-noto-bold text-12 text-accent-blue">포인트 내역</Text>
      </Pressable>
    </View>
  );
}
