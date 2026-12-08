import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image, Text, View } from 'react-native';

import { MYPAGE_IMAGES } from '@/constants/mypage';
import { colors } from '@/theme';

/** 01·02 상단 프로필 카드 (높이 97): 마음이 + 날짜 + 인사 + 단계 칩 + 함께한 날 */
interface ProfileCardProps {
  nickname: string | null;
  /** '12월 7일 (월)' */
  dateLabel: string;
  /** 마음이 단계 (모르면 칩 숨김) */
  stageLabel: string | null;
  /** 숨기기 설정이거나 모르면 null */
  daysTogether: number | null;
}

export default function ProfileCard({ nickname, dateLabel, stageLabel, daysTogether }: ProfileCardProps) {
  return (
    <View className="h-[97px] flex-row items-center gap-[22px] rounded-card-lg border border-line bg-surface px-4">
      <View className="h-[72px] w-[72px] items-center justify-center rounded-card-lg border-2 border-line-blue bg-fill">
        <Image
          source={MYPAGE_IMAGES.mascotDefault}
          resizeMode="contain"
          // 웹에서 Image className 크기가 원본 크기 inline style 에 덮여서 style 로 지정
          style={{ width: 60, height: 62 }}
          accessibilityLabel="마음이 캐릭터"
        />
      </View>
      <View className="flex-1 gap-[3px]">
        <Text className="font-noto text-12 text-ink-muted">{dateLabel}</Text>
        <Text className="font-noto-bold text-17 text-ink" numberOfLines={1}>
          {nickname ? (
            <>
              <Text className="text-primary">{nickname}</Text>님,{' '}
            </>
          ) : null}
          천천히 시작해요
        </Text>
        <View className="mt-0.5 flex-row items-center gap-[7px]">
          {stageLabel && (
            <View className="flex-row items-center gap-[3px] rounded-lg bg-soft-blue px-2 py-[3px]">
              <Text className="font-noto-bold text-12 text-primary">{stageLabel}</Text>
              <MaterialCommunityIcons name="sprout" size={13} color={colors.sprout} />
            </View>
          )}
          {daysTogether !== null && <Text className="font-noto text-12 text-ink-muted">함께한 지 {daysTogether}일째</Text>}
        </View>
      </View>
    </View>
  );
}
