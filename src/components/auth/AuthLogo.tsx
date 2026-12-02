import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { colors } from '@/theme';

/** "마인드브릿지" 워드마크 (시안의 로고 이미지 대신 텍스트 + 하트) */
export default function AuthLogo() {
  return (
    <View className="flex-row items-center" accessibilityRole="header" accessibilityLabel="마인드브릿지">
      <Text className="font-noto text-20 tracking-[3px] text-ink">마</Text>
      <View className="items-center">
        <Ionicons name="heart" size={8} color={colors.done} />
        <Text className="-mt-1.5 font-noto text-20 tracking-[3px] text-ink">인</Text>
      </View>
      <Text className="font-noto text-20 tracking-[3px] text-ink">드브릿지</Text>
    </View>
  );
}
