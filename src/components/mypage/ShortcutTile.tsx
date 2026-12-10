import { Pressable, Text, View } from 'react-native';

import Emoji, { type EmojiName } from '@/components/common/Emoji';
import { PAPER_BORDER, PAPER_FILL, PAPER_GLOW, PAPER_SHADOW, PaperGrain } from '@/components/scene/paper';

interface ShortcutTileProps {
  label: string;
  icon: EmojiName;
  onPress: () => void;
}

/** 마이페이지 바로가기 한 칸 (높이 68): 크림 종이 질감 + 아이콘 뒤 은은한 빛 + 아래 이름 */
export default function ShortcutTile({ label, icon, onPress }: ShortcutTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="flex-1 items-center gap-2.5 active:opacity-70"
    >
      {/* 그림자는 overflow-hidden 에 잘리지 않게 바깥 View 에 준다 */}
      <View className="h-[68px] w-full rounded-[18px]" style={{ boxShadow: PAPER_SHADOW }}>
        <View
          className="flex-1 items-center justify-center overflow-hidden rounded-[18px] border"
          style={{ borderColor: PAPER_BORDER, backgroundImage: PAPER_FILL }}
        >
          <View pointerEvents="none" className="absolute h-[74px] w-[74px]" style={{ backgroundImage: PAPER_GLOW }} />
          <PaperGrain />
          <Emoji name={icon} size={34} />
        </View>
      </View>
      <Text className="font-noto-medium text-13 text-ink">{label}</Text>
    </Pressable>
  );
}
