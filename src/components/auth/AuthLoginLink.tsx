import { Pressable, Text, View } from 'react-native';

interface AuthLoginLinkProps {
  onPressLogin: () => void;
}

/** 하단 "이미 계정이 있어요 · 로그인" 링크 (높이 44) */
export default function AuthLoginLink({ onPressLogin }: AuthLoginLinkProps) {
  return (
    <View className="h-11 flex-row items-center justify-center">
      <Text className="font-noto text-13 text-ink-sub">이미 계정이 있어요 · </Text>
      <Pressable accessibilityRole="link" accessibilityLabel="로그인" onPress={onPressLogin} hitSlop={8}>
        <Text className="font-noto-bold text-13 text-primary">로그인</Text>
      </Pressable>
    </View>
  );
}
