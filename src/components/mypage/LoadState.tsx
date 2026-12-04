import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

/** 마이페이지 조회 중(스피너) / 실패(문구 + 다시 시도) 자리 표시. 높이는 대신할 카드에 맞춘다 */
export default function LoadState({
  isError,
  errorText,
  onRetry,
  className,
}: {
  isError: boolean;
  errorText: string;
  onRetry: () => void;
  className?: string;
}) {
  return (
    <View className={cn('h-[97px] items-center justify-center gap-3', className)}>
      {isError ? (
        <>
          <Text className="font-noto text-14 text-ink-sub">{errorText}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            className="h-9 justify-center rounded-full border border-divider bg-surface px-4 active:opacity-70"
          >
            <Text className="font-noto-bold text-13 text-accent-blue">다시 시도</Text>
          </Pressable>
        </>
      ) : (
        <ActivityIndicator color={colors.primary} />
      )}
    </View>
  );
}
