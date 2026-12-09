import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';

import Emoji from '@/components/common/Emoji';
import ProfileImageSheet from '@/components/mypage/ProfileImageSheet';
import { getProfileImage } from '@/constants/mypage';
import { useUpdateProfile } from '@/hooks/useMypage';
import { colors } from '@/theme';

/** 01·02 상단 프로필 카드 (높이 97): 프로필 그림 + 날짜 + 인사 + 단계 칩 + 함께한 날. 그림을 누르면 프로필 그림 고르기 */
interface ProfileCardProps {
  nickname: string | null;
  /** 프로필 그림 key (null 이면 기본 그림) */
  profileImage: string | null;
  /** '12월 7일 (월)' */
  dateLabel: string;
  /** 마음이 단계 (모르면 칩 숨김) */
  stageLabel: string | null;
  /** 숨기기 설정이거나 모르면 null */
  daysTogether: number | null;
}

export default function ProfileCard({
  nickname,
  profileImage,
  dateLabel,
  stageLabel,
  daysTogether,
}: ProfileCardProps) {
  const image = getProfileImage(profileImage);
  const updateProfile = useUpdateProfile();
  const [sheetOpen, setSheetOpen] = useState(false);

  const saveProfileImage = (key: string) => {
    updateProfile.mutate(
      { profileImage: key },
      {
        onSuccess: () => setSheetOpen(false),
        onError: () => Alert.alert('저장하지 못했어요', '잠시 후 다시 시도해 주세요.'),
      },
    );
  };

  return (
    <View className="h-[97px] flex-row items-center gap-[22px] rounded-card-lg border border-line bg-surface px-4">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`프로필 그림 바꾸기, 지금 ${image.label}`}
        onPress={() => setSheetOpen(true)}
        className="h-[72px] w-[72px] items-center justify-center rounded-card-lg border-2 border-line-blue bg-fill active:opacity-70"
      >
        <Image
          source={image.source}
          resizeMode="contain"
          // 웹에서 Image className 크기가 원본 크기 inline style 에 덮여서 style 로 지정
          style={{ width: 60, height: 62 }}
        />
        {/* 바꿀 수 있다는 표시 (오른쪽 아래 연필) */}
        <View className="absolute -bottom-1 -right-1 h-6 w-6 items-center justify-center rounded-full border border-line bg-surface">
          <Ionicons name="pencil" size={12} color={colors['ink-sub']} />
        </View>
      </Pressable>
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
              <Emoji name="seedling" size={13} />
            </View>
          )}
          {daysTogether !== null && <Text className="font-noto text-12 text-ink-muted">함께한 지 {daysTogether}일째</Text>}
        </View>
      </View>

      <ProfileImageSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        value={profileImage}
        onSave={saveProfileImage}
        saving={updateProfile.isPending}
      />
    </View>
  );
}
