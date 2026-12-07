import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import type { CareAction, CareActionId } from '@/constants/myroom';
import { colors } from '@/theme';

const TILE_ICON_SIZE = 28;

interface ActionTileProps {
  label: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  /** 파란 활성 스타일 여부 */
  active: boolean;
  costLabel?: string;
  accessibilityLabel: string;
  accessibilityState?: { expanded: boolean };
  onPress: () => void;
}

/** 60×60 타일 + 라벨(간격 8) + 비용 칩(간격 6) */
function ActionTile({ label, icon, active, costLabel, accessibilityLabel, accessibilityState, onPress }: ActionTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      onPress={onPress}
      className="flex-1 items-center active:opacity-80"
    >
      <View
        className={cn(
          'h-[60px] w-[60px] items-center justify-center rounded-tile border-[1.5px]',
          active ? 'border-primary bg-soft-blue' : 'border-tile-off-line bg-tile-off',
        )}
      >
        <MaterialCommunityIcons
          name={icon}
          size={TILE_ICON_SIZE}
          color={active ? colors['accent-blue'] : colors['tile-off-icon']}
        />
      </View>
      <Text className="mt-2 font-noto-bold text-13 text-ink">{label}</Text>
      {costLabel && (
        <View className="mt-1.5 h-6 justify-center rounded-full border border-tile-off-line px-2.5">
          <Text className="font-noto-bold text-12 text-accent-blue">{costLabel}</Text>
        </View>
      )}
    </Pressable>
  );
}

interface CareActionRowProps {
  actions: CareAction[];
  isInventoryOpen: boolean;
  onPressAction: (id: CareActionId) => void;
  onPressBag: () => void;
}

/** 돌봄 액션 행 (높이 116, 4열 균등): 간식주기 / 씻기기 / 놀아주기 / 가방 */
export default function CareActionRow({ actions, isInventoryOpen, onPressAction, onPressBag }: CareActionRowProps) {
  return (
    <View className="h-[116px] flex-row">
      {actions.map((action) => (
        <ActionTile
          key={action.id}
          label={action.label}
          icon={action.icon}
          active
          costLabel={action.costLabel}
          accessibilityLabel={`${action.label}, ${action.costLabel}`}
          onPress={() => onPressAction(action.id)}
        />
      ))}
      <ActionTile
        label="가방"
        icon="bag-personal-outline"
        active={isInventoryOpen}
        accessibilityLabel={isInventoryOpen ? '가방 닫기' : '가방 열기'}
        accessibilityState={{ expanded: isInventoryOpen }}
        onPress={onPressBag}
      />
    </View>
  );
}
