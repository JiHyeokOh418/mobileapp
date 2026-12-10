import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import Emoji from '@/components/common/Emoji';
import ProfileImageSheet from '@/components/mypage/ProfileImageSheet';
import { getProfileImage } from '@/constants/mypage';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

/** 01·02 상단 프로필 카드 (높이 97 이상, 함께한 날 줄이 있으면 늘어남): 프로필 그림 + 날짜 + 인사 + 단계 칩 + 함께한 날. 그림을 누르면 프로필 그림 고르기 */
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
  /** glass: 마이페이지 하늘 띠 위에 겹치는 반투명 흰 카드 (기본은 흰 카드) */
  tone?: 'default' | 'glass';
}

/** 유리 카드 그림자 (className 으로 줄 수 없어 RN 내장 boxShadow 로 전달) */
const GLASS_SHADOW = '0px 10px 24px rgba(80, 90, 120, 0.1)';
const PHOTO_SHADOW = '0px 2px 6px rgba(120, 90, 50, 0.12)';

export default function ProfileCard({
  nickname,
  profileImage,
  dateLabel,
  stageLabel,
  daysTogether,
  tone = 'default',
}: ProfileCardProps) {
  const glass = tone === 'glass';
  const image = getProfileImage(profileImage);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <View
      className={cn(
        'min-h-[97px] flex-row items-center rounded-card-lg border px-4 py-3',
        glass ? 'gap-5 border-white/95 bg-white/80' : 'gap-[22px] border-line bg-surface',
      )}
      style={glass ? { boxShadow: GLASS_SHADOW } : undefined}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`프로필 그림 바꾸기, 지금 ${image.label}`}
        onPress={() => setSheetOpen(true)}
        className={cn(
          'h-[72px] w-[72px] items-center justify-center rounded-card-lg border-2 bg-fill active:opacity-70',
          glass ? 'border-surface' : 'border-line-blue',
        )}
        style={glass ? { boxShadow: PHOTO_SHADOW } : undefined}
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
        {/* 단계 이름이 길면('복수초 꽃봉오리 …') 함께한 날이 카드 밖으로 밀려나서 아래 줄로 따로 둔다 */}
        {stageLabel && (
          <View className="mt-0.5 flex-row items-center gap-[3px] self-start rounded-lg bg-soft-blue px-2 py-[3px]">
            <Text className="shrink font-noto-bold text-12 text-primary" numberOfLines={1}>
              {stageLabel}
            </Text>
            <Emoji name="seedling" size={13} />
          </View>
        )}
        {daysTogether !== null && <Text className="font-noto text-12 text-ink-muted">함께한 지 {daysTogether}일째</Text>}
      </View>

      <ProfileImageSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} value={profileImage} />
    </View>
  );
}
