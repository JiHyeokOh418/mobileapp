import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Image, Pressable, Text, View, type ImageSourcePropType } from 'react-native';

import { emojiSource } from '@/components/common/Emoji';
import { getProfileImage } from '@/constants/mypage';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface GreetingHeaderProps {
  /** 부를 이름 (닉네임, 없으면 가입할 때 받은 이름). 모르면(불러오는 중) null */
  name: string | null;
  /** 프로필 그림 key (마이페이지에서 고른 그림, null 이면 기본 그림) */
  profileImage: string | null;
  hasUnreadNotification: boolean;
  onPressProfile?: () => void;
  onPressNotification?: () => void;
  /** 메뉴 위젯(바로가기) 열기 */
  onPressMenu?: () => void;
  /** glass: 하늘 장면 위 (반투명 흰 버튼 + 진한 남색 글자). 기본은 흰 버튼 */
  tone?: 'default' | 'glass';
}

/** 홈 상단 아이콘 이미지 (@2x·@3x 는 기기 해상도에 맞춰 자동 선택) */
const HOME_ICONS = {
  /** 알림 없음: 종만 */
  bell: require('@/assets/images/home/icon-bell.png'),
  /** 알림 있음: 종 + 주황 동그라미 */
  bellUnread: require('@/assets/images/home/icon-bell-unread.png'),
  menu: require('@/assets/images/home/icon-menu.png'),
};

/** icon(벡터 아이콘 이름) 또는 image(이미지 파일) 중 하나만 받는다 */
type CircleButtonProps = {
  accessibilityLabel: string;
  showDot?: boolean;
  onPress?: () => void;
  glass?: boolean;
} & (
  | { icon: ComponentProps<typeof Ionicons>['name']; image?: never }
  | { image: ImageSourcePropType; icon?: never }
);

function CircleButton({ icon, image, accessibilityLabel, showDot = false, onPress, glass = false }: CircleButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full border active:opacity-70',
        glass ? 'border-glass-line bg-chip' : 'border-line bg-surface',
      )}
    >
      {image ? (
        // 웹에서 className 크기가 원본 크기 inline style 에 덮여 종이 거대해지므로 style 로 지정
        <Image source={image} resizeMode="contain" style={{ width: 24, height: 24 }} accessibilityIgnoresInvertColors />
      ) : (
        <Ionicons name={icon} size={22} color={colors.ink} />
      )}
      {showDot && (
        <View className="absolute right-2.5 top-[9px] h-2 w-2 rounded-full border-[1.5px] border-surface bg-noti-dot" />
      )}
    </Pressable>
  );
}

/** 인사 영역 (높이 48) */
export default function GreetingHeader({
  name,
  profileImage,
  hasUnreadNotification,
  onPressProfile,
  onPressNotification,
  onPressMenu,
  tone = 'default',
}: GreetingHeaderProps) {
  const glass = tone === 'glass';
  return (
    <View className="h-12 flex-row items-center">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="마이페이지로 이동"
        onPress={onPressProfile}
        className={cn(
          'h-11 w-11 items-center justify-center overflow-hidden rounded-full border active:opacity-70',
          glass ? 'border-glass-line bg-chip' : 'border-line bg-fill',
        )}
      >
        <Image
          source={getProfileImage(profileImage).source}
          resizeMode="contain"
          // 웹에서 Image className 크기가 원본 크기 inline style 에 덮여서 style 로 지정
          style={{ width: 36, height: 37 }}
          accessibilityIgnoresInvertColors
        />
      </Pressable>
      <View className="ml-3 flex-1">
        <Text className={cn('font-noto-bold text-20', glass ? 'text-home-sky-ink' : 'text-ink')} numberOfLines={1}>
          {name ? `${name}님, 안녕하세요!` : '안녕하세요!'}
        </Text>
        <Text className={cn('mt-0.5 font-noto text-12', glass ? 'text-home-sky-ink-sub' : 'text-ink-sub')}>오늘도 와주셨네요 반가워요</Text>
      </View>
      <View className="flex-row gap-2">
        {/* 3D 종 + 안 읽은 알림이 있으면 초록 점 (Figma 리디자인). 예전 종 이미지(HOME_ICONS.bell*)는 쓰지 않음 */}
        <CircleButton
          image={emojiSource('bell')}
          accessibilityLabel={hasUnreadNotification ? '알림, 새 알림 있음' : '알림'}
          showDot={hasUnreadNotification}
          onPress={onPressNotification}
          glass={glass}
        />
        {/* TODO(팀 확인): 피그마의 검색 아이콘을 메뉴 위젯(S12) 바로가기로 바꿈. 진입 위치가 명세·디자인에 없어 임시로 둠 */}
        <CircleButton image={HOME_ICONS.menu} accessibilityLabel="바로가기" onPress={onPressMenu} glass={glass} />
      </View>
    </View>
  );
}
