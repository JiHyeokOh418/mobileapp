import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Animated, Image, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { BagItem } from '@/apis/bag.api';
import { PLAY_DAILY_LIMIT, type InteractionResponse } from '@/apis/interaction.api';
import {
  DEFAULT_CHARACTER_NAME,
  STAT_LABELS,
  subjectParticle,
  toCleanliness,
  toFullness,
  type CharacterProfile,
} from '@/components/character/characterProfile';
import { getFurnitureKey, getItemImage, isBasicItem } from '@/components/item/itemAssets';
import NamePlate from '@/components/myroom/NamePlate';
import RoomIcon from '@/components/myroom/RoomIcon';
import { SEASON_LABEL, withObjectParticle } from '@/components/shop/shopItemView';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

/* 마이룸 나무판 스타일 (className 으로 줄 수 없는 그라데이션·안쪽 그림자는 RN 내장 backgroundImage / boxShadow 로 전달) */
const WOOD_FRAME_STYLE = {
  backgroundImage: `linear-gradient(180deg, ${colors['room-wood-top']} 0%, ${colors['room-wood-bottom']} 100%)`,
  boxShadow: 'inset 0px 3px 0px rgba(255, 255, 255, 0.25), 0px 8px 20px rgba(0, 0, 0, 0.35)',
} as const;
const CREAM_CARD_SHADOW = `inset 0px 3px 0px rgba(255, 255, 255, 0.8), inset 0px -3px 0px ${colors['room-tile-shade']}`;
const INFO_BOX_SHADOW = 'inset 0px 2px 3px rgba(110, 67, 34, 0.18)';
const ITEM_TILE_STYLE = {
  backgroundImage: `linear-gradient(180deg, ${colors['room-tile-top']} 0%, ${colors['room-tile-bottom']} 100%)`,
  boxShadow: `inset 0px -4px 0px ${colors['room-tile-shade']}, 0px 3px 0px ${colors['room-tile-line']}`,
} as const;
/** 결과 창 위로 걸쳐 나오는 큰 동그라미 액자 */
const BURST_STYLE = {
  backgroundImage: `radial-gradient(circle, ${colors['room-burst-center']} 0%, ${colors['room-burst-edge']} 100%)`,
  boxShadow: `0px 4px 0px ${colors['room-tile-line']}`,
} as const;
const BUTTON_STYLE = {
  primary: {
    backgroundImage: `linear-gradient(180deg, ${colors['room-btn-green-top']} 0%, ${colors['room-btn-green-bottom']} 100%)`,
    boxShadow: `inset 0px 3px 0px rgba(255, 255, 255, 0.45), inset 0px -4px 0px ${colors['room-btn-green-shade']}, 0px 3px 0px ${colors['room-tile-line']}`,
  },
  secondary: {
    backgroundImage: `linear-gradient(180deg, ${colors['room-tile-top']} 0%, ${colors['room-tile-bottom']} 100%)`,
    boxShadow: `inset 0px 3px 0px rgba(255, 255, 255, 0.45), inset 0px -4px 0px ${colors['room-tile-shade']}, 0px 3px 0px ${colors['room-tile-line']}`,
  },
} as const;

export type ItemUseStep = 'confirm' | 'complete';

/** 시트 대상: 가방·기본 아이템 사용, 또는 놀아주기(아이템 없음, 결과 단계만) */
export type InteractionTarget = { kind: 'item'; item: BagItem } | { kind: 'play' };

interface ItemUseSheetProps {
  /** null 이면 닫힘 */
  target: InteractionTarget | null;
  step: ItemUseStep;
  /** 결과 (complete 단계) */
  result: InteractionResponse | null;
  /** 지금 캐릭터 상태 (이름·배고픔·더러움 표시, 불러오는 중이면 null) */
  character: CharacterProfile | null;
  isUsing: boolean;
  /** 사용 실패 안내 문구 (400 이면 서버 detail 그대로) */
  errorMessage: string | null;
  onClose: () => void;
  onConfirm: () => void;
  /** 가구: "가구 배치하기" → 배치 화면으로 */
  onPlaceFurniture: (item: BagItem) => void;
}

/**
 * 가방 아이템 상세 + 사용하기 → 결과 창 (마이룸 나무판 스타일: 나무 테두리 안 크림색 카드, 아래에서 올라온다).
 * 기본 먹이기·씻기기·놀아주기 버튼은 confirm 없이 바로 요청하고 complete 단계로 연다.
 */
export default function ItemUseSheet({ target, onClose, isUsing, ...props }: ItemUseSheetProps) {
  // 요청 중에는 뒤로가기·바깥 터치로 닫지 않는다
  const close = () => {
    if (!isUsing) onClose();
  };

  return (
    <Modal visible={target !== null} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      {target && <SheetBody target={target} onClose={close} isUsing={isUsing} {...props} />}
    </Modal>
  );
}

type SheetBodyProps = Omit<ItemUseSheetProps, 'target'> & { target: InteractionTarget };

function SheetBody({ step, target, ...props }: SheetBodyProps) {
  const insets = useSafeAreaInsets();
  const [slide] = useState(() => new Animated.Value(1));

  // 아래에서 올라오는 등장 애니메이션 (PurchaseSheet 와 같은 방식)
  useEffect(() => {
    Animated.timing(slide, { toValue: 0, duration: 250, useNativeDriver: true }).start();
  }, [slide]);

  let content = null;
  if (step === 'complete' && props.result) {
    content = <CompleteContent {...props} target={target} result={props.result} />;
  } else if (target.kind === 'item') {
    content = <ConfirmContent {...props} item={target.item} />;
  }

  return (
    <View className="flex-1 justify-end">
      <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={props.onClose} className="absolute inset-0 bg-ink/40" />

      {/* Animated.View 에는 className 이 적용되지 않아 애니메이션만 맡기고 모양은 안쪽 View 에 준다 */}
      <Animated.View
        style={{ transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 600] }) }] }}
      >
        {/* 하단 인셋은 기기마다 달라 className 으로 줄 수 없음 */}
        <View className="px-2.5" style={{ paddingBottom: insets.bottom + 12 }}>
          <View className="rounded-[26px] border-[3px] border-room-wood-line p-2.5" style={WOOD_FRAME_STYLE}>
            <View className="rounded-[18px] bg-room-drawer px-4 pb-4 pt-[18px]" style={{ boxShadow: CREAM_CARD_SHADOW }}>
              {content}
            </View>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className="font-noto-bold text-14 text-room-ink-sub">{label}</Text>
      <Text className="font-noto-bold text-14 text-room-ink">{value}</Text>
    </View>
  );
}

/** 정보 줄을 담는 움푹한 칸 */
function InfoBox({ children }: { children: ReactNode }) {
  return (
    <View className="mt-3.5 gap-[7px] rounded-[14px] bg-room-info px-3.5 py-2.5" style={{ boxShadow: INFO_BOX_SHADOW }}>
      {children}
    </View>
  );
}

function SheetButton({
  label,
  onPress,
  variant,
  disabled = false,
  loading = false,
}: {
  label: string;
  onPress: () => void;
  variant: 'primary' | 'secondary';
  disabled?: boolean;
  loading?: boolean;
}) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      onPress={onPress}
      disabled={disabled || loading}
      className={cn(
        'h-[48px] flex-1 items-center justify-center rounded-2xl border-[2.5px] border-room-tile-line active:opacity-80',
        disabled && 'opacity-40',
      )}
      style={BUTTON_STYLE[variant]}
    >
      {loading ? (
        <ActivityIndicator color={primary ? colors['on-primary'] : colors['room-ink']} />
      ) : (
        <Text className={cn('font-noto-bold text-15', primary ? 'text-on-primary' : 'text-room-ink')}>{label}</Text>
      )}
    </Pressable>
  );
}

type ConfirmContentProps = Omit<SheetBodyProps, 'step' | 'target' | 'result'> & { item: BagItem };

function ConfirmContent({
  item,
  character,
  isUsing,
  errorMessage,
  onClose,
  onConfirm,
  onPlaceFurniture,
}: ConfirmContentProps) {
  const basic = isBasicItem(item.itemId);
  const isSnack = item.category === 'snack';
  const isCare = item.category === 'care';
  const usable = isSnack || isCare;
  // 앱에 그림이 있는 가구만 배치할 수 있다
  const placeable = item.category === 'furniture' && getFurnitureKey(item.itemId) !== null;

  const title = isSnack
    ? `${withObjectParticle(item.name)} 줄까요?`
    : isCare
      ? `${withObjectParticle(item.name)} 쓸까요?`
      : item.name;
  const effect = isSnack
    ? `${STAT_LABELS.fullness} +${item.hungerRestore ?? 0}`
    : isCare
      ? `${STAT_LABELS.cleanliness} +${item.dirtinessRestore ?? 0}`
      : null;
  const meta = [!basic && item.season ? SEASON_LABEL[item.season] : null, effect].filter(Boolean).join(' · ');
  const statValue = (value: number | undefined, toDisplay: (raw: number) => number) =>
    value === undefined ? '-' : String(toDisplay(value));

  return (
    <View>
      {/* 제목: 이중 테두리 이름표를 카드 위 테두리에 걸친다 */}
      <View className="-mt-[34px] mb-2 items-center" accessible accessibilityRole="header" accessibilityLabel={title}>
        <NamePlate text={title} size="md" />
      </View>

      <View className="mt-1.5 flex-row items-center gap-3.5">
        <ItemTile itemId={item.itemId} />
        <View className="flex-1">
          <Text className="font-noto-bold text-17 text-room-ink">{item.name}</Text>
          {meta !== '' && <Text className="mt-0.5 font-noto-bold text-12 text-room-exp-text">{meta}</Text>}
          {item.description && <Text className="font-noto text-12 text-room-ink-sub">{item.description}</Text>}
        </View>
      </View>

      <InfoBox>
        {!basic && <InfoRow label="보유 개수" value={`${item.quantity}개`} />}
        {isSnack && <InfoRow label={`지금 ${STAT_LABELS.fullness}`} value={statValue(character?.hunger, toFullness)} />}
        {isCare && <InfoRow label={`지금 ${STAT_LABELS.cleanliness}`} value={statValue(character?.dirtiness, toCleanliness)} />}
        {placeable && <Text className="font-noto-bold text-13 text-room-ink-sub">마이룸 바닥에 놓을 수 있어요</Text>}
        {!usable && !placeable && <Text className="font-noto-bold text-13 text-room-ink-sub">아직 쓸 수 없는 아이템이에요</Text>}
      </InfoBox>

      {errorMessage && (
        <Text className="mt-3 font-noto text-12 text-danger" accessibilityLiveRegion="polite">
          {errorMessage}
        </Text>
      )}

      <View className="mt-4 flex-row gap-2.5">
        <SheetButton label="닫기" variant="secondary" onPress={onClose} disabled={isUsing} />
        {placeable ? (
          // 놓은 가구는 가방에 보이지 않는다 (옮기기·배치 해제는 마이룸에서 가구를 눌러서)
          <SheetButton label="가구 배치하기" variant="primary" onPress={() => onPlaceFurniture(item)} />
        ) : (
          <SheetButton
            label={isSnack ? '주기' : isCare ? '쓰기' : '준비 중이에요'}
            variant="primary"
            onPress={onConfirm}
            disabled={!usable}
            loading={isUsing}
          />
        )}
      </View>
    </View>
  );
}

type CompleteContentProps = Omit<SheetBodyProps, 'step' | 'result'> & { result: InteractionResponse };

function CompleteContent({ target, result, character, onClose }: CompleteContentProps) {
  const name = `${character?.name ?? DEFAULT_CHARACTER_NAME}`;
  const nameWithParticle = `${name}${subjectParticle(name)}`;
  const kind = target.kind === 'play' ? 'play' : target.item.category === 'snack' ? 'snack' : 'care';
  const title =
    kind === 'play'
      ? `${nameWithParticle} 신나게 놀았어요`
      : kind === 'snack'
        ? `${nameWithParticle} 맛있게 먹었어요`
        : `${nameWithParticle} 깨끗해졌어요`;

  // 단계 상승은 성장 연출(LevelUpOverlay)이 먼저 보여 주므로 여기서는 도감·계정 레벨만 안내한다
  const notices: string[] = [];
  const flowerName = result.currentFlower?.name;
  if (result.newFlowerRegistered && flowerName) {
    notices.push(`${flowerName}${subjectParticle(flowerName)} 도감에 등록됐어요`);
  }
  if (result.accountLevelUp) notices.push(`계정 레벨이 올랐어요 (Lv.${result.accountLevel})`);

  return (
    <View>
      <View className="items-center">
        {/* 큰 동그라미 액자: 카드 위 테두리 밖으로 걸쳐 나온다 */}
        <View
          className="-mt-[62px] h-24 w-24 items-center justify-center rounded-full border-[3px] border-room-tile-line"
          style={BURST_STYLE}
        >
          {target.kind === 'item' && !isBasicItem(target.item.itemId) ? (
            <ItemImage itemId={target.item.itemId} size={60} />
          ) : (
            // 놀아주기·기본 간식주기·씻기기는 아이템 그림이 없어서 돌봄 타일과 같은 아이콘을 보여 준다
            <RoomIcon name={kind === 'play' ? 'ball' : kind === 'snack' ? 'cookie' : 'bubbles'} size={68} />
          )}
        </View>
        <Text className="mt-2 font-noto-bold text-18 text-room-ink" accessibilityRole="header">
          {title}
        </Text>
        <View className="mt-1.5 rounded-full border-[1.5px] border-room-free bg-room-exp-bg px-3">
          <Text className="font-noto-bold text-13 text-room-exp-text">경험치 +{result.expGained}</Text>
        </View>
      </View>

      <InfoBox>
        {kind !== 'care' && <InfoRow label={`지금 ${STAT_LABELS.fullness}`} value={String(toFullness(result.hunger))} />}
        {kind !== 'snack' && <InfoRow label={`지금 ${STAT_LABELS.cleanliness}`} value={String(toCleanliness(result.dirtiness))} />}
        {kind === 'play' && result.playCountToday !== null && result.playCountToday !== undefined && (
          <InfoRow label="오늘 놀아준 횟수" value={`${result.playCountToday} / ${PLAY_DAILY_LIMIT}`} />
        )}
        {result.remainingQuantity !== null && result.remainingQuantity !== undefined && (
          <InfoRow label="남은 개수" value={`${result.remainingQuantity}개`} />
        )}
      </InfoBox>

      {notices.map((notice) => (
        <Text key={notice} className="mt-3 text-center font-noto-bold text-14 text-room-exp-text">
          {notice}
        </Text>
      ))}

      <View className="mt-4 flex-row">
        <SheetButton label="확인" variant="primary" onPress={onClose} />
      </View>
    </View>
  );
}

/** 아이템 그림 (없으면 빈 자리) */
function ItemImage({ itemId, size }: { itemId: number; size: number }) {
  const image = getItemImage(itemId);
  return image ? (
    <Image source={image} resizeMode="contain" style={{ width: size, height: size }} />
  ) : (
    <View className="rounded-button bg-placeholder" style={{ width: size, height: size }} />
  );
}

/** 확인 창의 아이템 칸 (돌봄 타일과 같은 크림색 칸) */
function ItemTile({ itemId }: { itemId: number }) {
  return (
    <View
      className="h-[76px] w-[76px] items-center justify-center rounded-[18px] border-[2.5px] border-room-tile-line"
      style={ITEM_TILE_STYLE}
    >
      <ItemImage itemId={itemId} size={48} />
    </View>
  );
}
