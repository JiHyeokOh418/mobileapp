import { Image, View, type ImageSourcePropType } from 'react-native';

import { cn } from '@/lib/utils';

const LOCKED_BLUR_RADIUS = 6;

interface ShopItemThumbProps {
  image: ImageSourcePropType | null;
  /** 바깥 상자 크기·반경 클래스 */
  className: string;
  /** 이미지 크기 클래스 (32px 목업 간식은 2배 정도로 키워서 보여준다) */
  imageClassName: string;
  /** 잠긴 상품: 흰 배경 + 블러 */
  dimmed?: boolean;
  /** 강조 테두리 (구매 완료 시트) */
  highlighted?: boolean;
}

/** 상품 이미지 상자. 이미지가 없으면(가구 등 에셋 전) 같은 크기의 회색 placeholder 를 둔다 */
export default function ShopItemThumb({ image, className, imageClassName, dimmed, highlighted }: ShopItemThumbProps) {
  return (
    <View
      className={cn(
        'items-center justify-center',
        dimmed ? 'bg-surface' : 'bg-soft-blue',
        highlighted && 'border border-primary',
        className,
      )}
    >
      {image ? (
        <Image
          source={image}
          resizeMode="contain"
          // 잠긴 상품은 무엇인지 흐릿하게만 보이도록 블러 (blurRadius 는 prop 이라 className 으로 줄 수 없음)
          blurRadius={dimmed ? LOCKED_BLUR_RADIUS : 0}
          className={cn(imageClassName, dimmed && 'opacity-60')}
        />
      ) : (
        <View className={cn('rounded-button bg-placeholder', imageClassName)} />
      )}
    </View>
  );
}
