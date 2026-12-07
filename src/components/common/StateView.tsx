import { ActivityIndicator, Image, Text, View } from 'react-native';

import { SecondaryButton } from '@/components/common/Buttons';
import { colors } from '@/theme';

const MASCOT = require('@/assets/images/mypage/mascot-default.png');

/** 가운데 로딩 표시 */
export function LoadingView({ label = '불러오고 있어요' }: { label?: string }) {
  return (
    <View className="flex-1 items-center justify-center gap-3 py-16">
      <ActivityIndicator color={colors.primary} />
      <Text className="font-noto text-14 text-ink-sub">{label}</Text>
    </View>
  );
}

interface EmptyViewProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** 빈 상태: 마음이 + 한 줄 안내 + (선택) 보조 버튼 */
export function EmptyView({ message, actionLabel, onAction }: EmptyViewProps) {
  return (
    <View className="flex-1 items-center justify-center py-16">
      <Image source={MASCOT} className="h-[120px] w-[120px]" resizeMode="contain" accessibilityLabel="마음이" />
      <Text className="mt-4 text-center font-noto-medium text-15 text-ink-sub">{message}</Text>
      {actionLabel && onAction ? <SecondaryButton label={actionLabel} onPress={onAction} className="mt-5" /> : null}
    </View>
  );
}

/** 오류: 부드러운 안내 + 다시 시도 */
export function ErrorView({
  message = '잠시 불러오지 못했어요. 조금 뒤에 다시 시도해 주세요',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return <EmptyView message={message} actionLabel={onRetry ? '다시 불러오기' : undefined} onAction={onRetry} />;
}
