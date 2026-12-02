import { Image, View, type ImageSourcePropType } from 'react-native';

import { cn } from '@/lib/utils';

interface MascotImageProps {
  source: ImageSourcePropType | null;
  /** 크기 className (예: 'h-[170px] w-[150px]') */
  sizeClassName: string;
  /** 발밑 타원 표시 여부 */
  withFloor?: boolean;
  accessibilityLabel?: string;
}

/** 마음이 이미지 + 발밑 타원. 이미지가 없으면 placeholder 박스를 보여준다 */
export default function MascotImage({
  source,
  sizeClassName,
  withFloor = true,
  accessibilityLabel = '마음이 캐릭터',
}: MascotImageProps) {
  return (
    <View className="items-center">
      {source ? (
        <Image
          source={source}
          className={sizeClassName}
          resizeMode="contain"
          accessibilityLabel={accessibilityLabel}
        />
      ) : (
        <View className={cn('rounded-card bg-placeholder', sizeClassName)} accessibilityLabel={accessibilityLabel} />
      )}
      {withFloor && <View className="-mt-2 h-4 w-[90%] rounded-full bg-mascot-floor" />}
    </View>
  );
}
