import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { BagItem } from '@/apis/bag.api';
import { PLAY_DAILY_LIMIT, type InteractionResponse } from '@/apis/interaction.api';
import { getStageLabel, isLevelUp } from '@/components/character/characterAssets';
import {
  DEFAULT_CHARACTER_NAME,
  STAT_LABELS,
  subjectParticle,
  toCleanliness,
  toFullness,
  type CharacterProfile,
} from '@/components/character/characterProfile';
import { getFurnitureKey, getItemImage, isBasicItem } from '@/components/item/itemAssets';
import Emoji from '@/components/common/Emoji';
import ShopItemThumb from '@/components/shop/ShopItemThumb';
import { SEASON_LABEL, withObjectParticle } from '@/components/shop/shopItemView';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

export type ItemUseStep = 'confirm' | 'complete';

/** 시트 대상: 가방·기본 아이템 사용, 또는 놀아주기(아이템 없음, 결과 단계만) */
export type InteractionTarget = { kind: 'item'; item: BagItem } | { kind: 'play' };

interface ItemUseSheetProps {
  /** null 이면 닫힘 */
  target: InteractionTarget | null;
  step: ItemUseStep;
  /** 결과 (complete 단계) */
  result: InteractionResponse | null;
  /** 요청 전 캐릭터 레벨 (성장 안내용) */
  levelBefore: number | null;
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
 * 가방 아이템 상세 + 사용하기 → 결과 바텀시트 (PurchaseSheet 와 같은 모양).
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
        <View
          className="rounded-t-sheet bg-surface px-4 pt-6 ios:shadow-sheet android:elevation-sheet"
          // 하단 인셋은 기기마다 달라 className 으로 줄 수 없음
          style={{ paddingBottom: insets.bottom + 16 }}
        >
          {content}
        </View>
      </Animated.View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className="font-noto text-14 text-ink-sub">{label}</Text>
      <Text className="font-noto-bold text-14 text-ink">{value}</Text>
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
        'h-[48px] flex-1 items-center justify-center rounded-card border',
        primary ? 'border-accent-blue bg-primary active:opacity-80' : 'border-divider bg-surface active:opacity-70',
        disabled && 'opacity-40',
      )}
    >
      {loading ? (
        <ActivityIndicator color={colors['on-primary']} />
      ) : (
        <Text className={cn('font-noto-bold text-14', primary ? 'text-on-primary' : 'text-ink')}>{label}</Text>
      )}
    </Pressable>
  );
}

type ConfirmContentProps = Omit<SheetBodyProps, 'step' | 'target' | 'result' | 'levelBefore'> & { item: BagItem };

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
      <Text className="font-noto-bold text-20 text-ink" accessibilityRole="header">
        {title}
      </Text>

      <View className="mt-4 flex-row items-center gap-4">
        <ShopItemThumb
          image={getItemImage(item.itemId)}
          className="h-[76px] w-[76px] rounded-card border border-line"
          imageClassName="h-12 w-12"
        />
        <View className="flex-1">
          <Text className="font-noto-bold text-17 text-ink">{item.name}</Text>
          {meta !== '' && <Text className="font-noto text-12 text-accent-blue">{meta}</Text>}
          {item.description && <Text className="font-noto text-12 text-ink-sub">{item.description}</Text>}
        </View>
      </View>

      <View className="mt-4 gap-2 rounded-card border border-line bg-fill px-4 py-3">
        {!basic && <InfoRow label="보유 개수" value={`${item.quantity}개`} />}
        {isSnack && <InfoRow label={`지금 ${STAT_LABELS.fullness}`} value={statValue(character?.hunger, toFullness)} />}
        {isCare && <InfoRow label={`지금 ${STAT_LABELS.cleanliness}`} value={statValue(character?.dirtiness, toCleanliness)} />}
        {placeable && <Text className="font-noto text-14 text-ink-sub">마이룸 바닥에 놓을 수 있어요</Text>}
        {!usable && !placeable && <Text className="font-noto text-14 text-ink-sub">아직 쓸 수 없는 아이템이에요</Text>}
      </View>

      {errorMessage && (
        <Text className="mt-3 font-noto text-12 text-danger" accessibilityLiveRegion="polite">
          {errorMessage}
        </Text>
      )}

      <View className="mt-6 flex-row gap-4">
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

function CompleteContent({ target, result, levelBefore, character, onClose }: CompleteContentProps) {
  const name = `${character?.name ?? DEFAULT_CHARACTER_NAME}`;
  const nameWithParticle = `${name}${subjectParticle(name)}`;
  const kind = target.kind === 'play' ? 'play' : target.item.category === 'snack' ? 'snack' : 'care';
  const title =
    kind === 'play'
      ? `${nameWithParticle} 신나게 놀았어요`
      : kind === 'snack'
        ? `${nameWithParticle} 맛있게 먹었어요`
        : `${nameWithParticle} 깨끗해졌어요`;

  const notices: string[] = [];
  if (levelBefore !== null && isLevelUp(levelBefore, result.characterLevel)) {
    notices.push(
      result.characterLevel < levelBefore
        ? '꽃이 지고 다시 새싹이 돋았어요!'
        : `${getStageLabel(result.characterLevel)} 단계로 자랐어요!`,
    );
  }
  const flowerName = result.currentFlower?.name;
  if (result.newFlowerRegistered && flowerName) {
    notices.push(`${flowerName}${subjectParticle(flowerName)} 도감에 등록됐어요`);
  }
  if (result.accountLevelUp) notices.push(`계정 레벨이 올랐어요 (Lv.${result.accountLevel})`);

  return (
    <View>
      <View className="items-center">
        {target.kind === 'item' && !isBasicItem(target.item.itemId) ? (
          <ShopItemThumb
            image={getItemImage(target.item.itemId)}
            highlighted
            className="h-[104px] w-[104px] rounded-card-lg"
            imageClassName="h-16 w-16"
          />
        ) : (
          // 놀아주기·기본 간식주기·씻기기는 아이템 그림이 없어서 돌봄 버튼과 같은 3D 아이콘을 보여 준다
          <View className="h-[104px] w-[104px] items-center justify-center rounded-card-lg border border-primary bg-surface">
            <Emoji name={kind === 'play' ? 'soccer_ball' : kind === 'snack' ? 'cookie' : 'bubbles'} size={60} />
          </View>
        )}
        <Text className="mt-5 font-noto-bold text-20 text-ink" accessibilityRole="header">
          {title}
        </Text>
        <Text className="mt-1 font-noto text-15 text-ink-sub">경험치 +{result.expGained}</Text>
      </View>

      <View className="mt-4 gap-2 rounded-card border border-line bg-fill px-4 py-3">
        {kind !== 'care' && <InfoRow label={`지금 ${STAT_LABELS.fullness}`} value={String(toFullness(result.hunger))} />}
        {kind !== 'snack' && <InfoRow label={`지금 ${STAT_LABELS.cleanliness}`} value={String(toCleanliness(result.dirtiness))} />}
        {kind === 'play' && result.playCountToday !== null && result.playCountToday !== undefined && (
          <InfoRow label="오늘 놀아준 횟수" value={`${result.playCountToday} / ${PLAY_DAILY_LIMIT}`} />
        )}
        {result.remainingQuantity !== null && result.remainingQuantity !== undefined && (
          <InfoRow label="남은 개수" value={`${result.remainingQuantity}개`} />
        )}
      </View>

      {notices.map((notice) => (
        <Text key={notice} className="mt-3 text-center font-noto-bold text-14 text-accent-blue">
          {notice}
        </Text>
      ))}

      <View className="mt-6 flex-row">
        <SheetButton label="확인" variant="primary" onPress={onClose} />
      </View>
    </View>
  );
}
