import { Image, Pressable, Text, View } from 'react-native';

import type { CollectionTabInfo } from '@/components/collection/collectionView';

interface BookCoverProps {
  info: CollectionTabInfo;
  /** 캐릭터 이름 (표지 첫 줄 "마음이의") */
  characterName: string;
  /** "6 / 16" */
  countText: string;
  /** 화면 너비로 계산한 책 너비 (높이는 표지 비율로 정해짐) */
  width: number;
  onPress: () => void;
}

/**
 * 도감 책 표지 (도감 메인 캐러셀의 한 권). 표지 이미지(744×1086 @3x) 위에
 * 왼쪽 위 제목 두 줄과 오른쪽 아래 "모은 꽃 6 / 16" 뱃지를 올린다.
 * 오른쪽 끝 잠금 탭이 튀어나와 있어 뱃지는 책 몸통(이미지 너비의 96.8%) 안쪽에 둔다.
 */
export default function BookCover({ info, characterName, countText, width, onPress }: BookCoverProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${characterName}의 ${info.title}, ${info.countLabel} ${countText}`}
      accessibilityHint="상세 도감을 열어요"
      onPress={onPress}
      // 책 너비는 화면 너비에서 계산되는 런타임 값
      style={{ width }}
      className="aspect-[0.685] active:opacity-90"
    >
      <Image source={info.cover} resizeMode="contain" className="absolute inset-0 !h-full !w-full" />

      <View className="pl-9 pt-7">
        <Text className="font-noto-bold text-22 text-on-primary">{characterName}의</Text>
        <Text className="font-noto-bold text-18 text-on-primary">{info.title}</Text>
      </View>

      <View className="absolute bottom-5 right-6 flex-row items-center gap-1.5 rounded-full bg-surface px-3 py-1">
        <Text className="font-noto-medium text-12 text-ink-sub">{info.countLabel}</Text>
        <Text className="font-noto-bold text-13 text-primary">{countText}</Text>
      </View>
    </Pressable>
  );
}
