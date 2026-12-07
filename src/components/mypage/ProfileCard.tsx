import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image, Text, View } from 'react-native';

import { MYPAGE_IMAGES } from '@/constants/mypage';
import type { MyPageUser } from '@/mocks/mypage';
import { colors } from '@/theme';

/** 01·02 상단 프로필 카드 (높이 97): 마음이 + 날짜 + 인사 + 단계 칩 + 함께한 날 */
export default function ProfileCard({ user }: { user: MyPageUser }) {
  return (
    <View className="h-[97px] flex-row items-center gap-[22px] rounded-card-lg border border-line bg-surface px-4">
      <View className="h-[72px] w-[72px] items-center justify-center rounded-card-lg border-2 border-line-blue bg-app">
        <Image
          source={MYPAGE_IMAGES.mascotDefault}
          resizeMode="contain"
          // 웹에서 Image className 크기가 원본 크기 inline style 에 덮여서 style 로 지정
          style={{ width: 60, height: 62 }}
          accessibilityLabel="마음이 캐릭터"
        />
      </View>
      <View className="flex-1 gap-[3px]">
        <Text className="font-noto text-12 text-ink-muted">{user.dateLabel}</Text>
        <Text className="font-noto-bold text-17 text-ink" numberOfLines={1}>
          <Text className="text-primary">{user.nickname}</Text>님, 천천히 시작해요
        </Text>
        <View className="mt-0.5 flex-row items-center gap-[7px]">
          <View className="flex-row items-center gap-[3px] rounded-lg bg-soft-blue px-2 py-[3px]">
            <Text className="font-noto-bold text-12 text-primary">{user.stageLabel}</Text>
            <MaterialCommunityIcons name="sprout" size={13} color={colors.sprout} />
          </View>
          <Text className="font-noto text-12 text-ink-muted">함께한 지 {user.daysTogether}일째</Text>
        </View>
      </View>
    </View>
  );
}
