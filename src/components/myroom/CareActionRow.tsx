import { Pressable, Text, View } from 'react-native';

import NamePlate from '@/components/myroom/NamePlate';
import RoomIcon, { type RoomIconName } from '@/components/myroom/RoomIcon';
import type { CareAction, CareActionId } from '@/constants/myroom';
import { colors } from '@/theme';

/** 타일 크기와 그 위로 튀어나오는 아이콘 크기 (레퍼런스: 아이콘이 감싸는 칸보다 크다) */
const TILE_SIZE = 56;
const TILE_ICON_SIZE = 62;

/** 크림색(기본) / 노란색(가방 열림) 타일 바탕과 두께감 (className 으로 줄 수 없어 style 로 전달) */
const TILE_STYLE = {
  normal: {
    backgroundImage: `linear-gradient(180deg, ${colors['room-tile-top']} 0%, ${colors['room-tile-bottom']} 100%)`,
    boxShadow: `inset 0px 3px 0px rgba(255, 255, 255, 0.7), inset 0px -5px 0px ${colors['room-tile-shade']}, 0px 2px 0px ${colors['room-tile-line']}`,
  },
  highlighted: {
    backgroundImage: `linear-gradient(180deg, ${colors['room-tile-on-top']} 0%, ${colors['room-tile-on-bottom']} 100%)`,
    boxShadow: `inset 0px 3px 0px rgba(255, 255, 255, 0.7), inset 0px -5px 0px ${colors['room-tile-on-shade']}, 0px 2px 0px ${colors['room-tile-line']}`,
  },
} as const;

interface ActionTileProps {
  label: string;
  icon: RoomIconName;
  /** 노란 타일 (가방이 열려 있을 때) */
  highlighted: boolean;
  costLabel?: string;
  accessibilityLabel: string;
  accessibilityState?: { expanded: boolean };
  onPress: () => void;
}

/** 크림색 타일(56) + 타일 위로 튀어나온 아이콘(62) + 비용 꼬리표 + 이중 테두리 이름표(타일 아래에 걸친다) */
function ActionTile({ label, icon, highlighted, costLabel, accessibilityLabel, accessibilityState, onPress }: ActionTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      onPress={onPress}
      className="flex-1 items-center active:opacity-80"
    >
      <View
        className="-mt-[18px] items-center rounded-[17px] border-[2.5px] border-room-tile-line"
        style={{ width: TILE_SIZE, height: TILE_SIZE, ...TILE_STYLE[highlighted ? 'highlighted' : 'normal'] }}
      >
        {/* 위쪽 반짝 하이라이트 */}
        <View className="absolute inset-x-2.5 top-[5px] h-2 rounded-[5px] bg-room-tile-gloss" />
        {/* 아이콘은 타일보다 커서 위로 튀어나온다 (가운데 정렬, 위로 15 올림) */}
        <View className="absolute -top-[15px] items-center" style={{ left: (TILE_SIZE - 5 - TILE_ICON_SIZE) / 2 }}>
          <RoomIcon name={icon} size={TILE_ICON_SIZE} />
        </View>
        {costLabel && (
          <View className="absolute -right-3 -top-3 rounded-[7px] border-2 border-room-tile-top bg-room-free px-[5px]">
            <Text className="font-noto-bold text-10 text-on-primary">{costLabel}</Text>
          </View>
        )}
      </View>
      <View className="-mt-2.5">
        <NamePlate text={label} />
      </View>
    </Pressable>
  );
}

interface CareActionRowProps {
  actions: CareAction[];
  isInventoryOpen: boolean;
  onPressAction: (id: CareActionId) => void;
  onPressBag: () => void;
}

/** 돌봄 행 (나무판 닫힘 높이와 같은 70, 4열 균등): 간식주기 / 씻기기 / 놀아주기 / 가방. 타일은 나무판 위로 걸쳐 올라온다 */
export default function CareActionRow({ actions, isInventoryOpen, onPressAction, onPressBag }: CareActionRowProps) {
  return (
    <View className="h-[70px] flex-row gap-2.5 px-3.5">
      {actions.map((action) => (
        <ActionTile
          key={action.id}
          label={action.label}
          icon={action.icon}
          highlighted={false}
          costLabel={action.costLabel}
          accessibilityLabel={`${action.label}, ${action.costLabel}`}
          onPress={() => onPressAction(action.id)}
        />
      ))}
      <ActionTile
        label="가방"
        icon="backpack"
        highlighted={isInventoryOpen}
        accessibilityLabel={isInventoryOpen ? '가방 닫기' : '가방 열기'}
        accessibilityState={{ expanded: isInventoryOpen }}
        onPress={onPressBag}
      />
    </View>
  );
}
