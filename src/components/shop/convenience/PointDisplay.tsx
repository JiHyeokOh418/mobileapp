import { Pressable, Text, View } from 'react-native';

interface PointDisplayProps {
  /** 보유 포인트 (불러오는 중이면 null) */
  points: number | null;
  /** 누르면 포인트 내역 */
  onPress: () => void;
}

/** 계산대 LCD 화면 모양 포인트 잔액 (짙은 테두리 + 초록 글자) */
export default function PointDisplay({ points, onPress }: PointDisplayProps) {
  const label = points === null ? '----P' : `${points.toLocaleString('ko-KR')}P`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`보유 포인트 ${points === null ? '불러오는 중' : label}`}
      accessibilityHint="포인트 내역을 열어요"
      onPress={onPress}
      className="rounded-[10px] bg-cvs-lcd-frame p-1 active:opacity-80 ios:shadow-card android:elevation-card"
    >
      <View className="min-w-[92px] rounded-md bg-cvs-lcd-bg px-2.5 py-0.5">
        <Text className="font-noto-medium text-10 text-cvs-lcd-text/70">POINT</Text>
        <Text numberOfLines={1} className="text-right font-noto-bold text-18 tracking-wider text-cvs-lcd-text">
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
