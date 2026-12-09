import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import BottomSheet from '@/components/common/BottomSheet';
import { PrimaryButton } from '@/components/common/Buttons';
import { getProfileImage, PROFILE_IMAGES } from '@/constants/mypage';
import { cn } from '@/lib/utils';

interface ProfileImageSheetProps {
  visible: boolean;
  onClose: () => void;
  /** 지금 프로필 그림 key (null 이면 기본 그림) */
  value: string | null;
  onSave: (key: string) => void;
  saving: boolean;
}

/** 프로필 그림 고르기 시트: 그림을 고르고 저장하면 onSave(key) */
export default function ProfileImageSheet({ visible, onClose, ...props }: ProfileImageSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title="프로필 그림" subtitle="마이페이지에 보일 그림을 골라 주세요">
      <ProfileImageGrid {...props} />
    </BottomSheet>
  );
}

/** 시트가 열릴 때마다 새로 마운트되어, 고른 값이 지금 프로필 그림으로 초기화된다 */
function ProfileImageGrid({ value, onSave, saving }: Omit<ProfileImageSheetProps, 'visible' | 'onClose'>) {
  const [selected, setSelected] = useState(getProfileImage(value).key);

  return (
    <>
      <View className="mt-5 flex-row flex-wrap gap-y-4" accessibilityRole="radiogroup">
        {PROFILE_IMAGES.map((image) => {
          const checked = image.key === selected;
          return (
            <Pressable
              key={image.key}
              accessibilityRole="radio"
              accessibilityLabel={image.label}
              accessibilityState={{ checked }}
              onPress={() => setSelected(image.key)}
              className="w-1/3 items-center gap-2 active:opacity-70"
            >
              <View
                className={cn(
                  'h-[84px] w-[84px] items-center justify-center rounded-card-lg',
                  checked ? 'border-2 border-primary bg-soft-blue' : 'border border-line bg-fill',
                )}
              >
                <Image source={image.source} resizeMode="contain" style={{ width: 64, height: 66 }} />
              </View>
              <Text className={cn('text-13', checked ? 'font-noto-bold text-primary' : 'font-noto text-ink-sub')}>
                {image.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <PrimaryButton
        label="저장"
        onPress={() => onSave(selected)}
        disabled={selected === getProfileImage(value).key}
        loading={saving}
        className="mt-6"
      />
    </>
  );
}
