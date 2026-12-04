import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Season, ShopItem } from '@/apis/shop.api';
import { STAT_LABELS } from '@/components/character/characterProfile';
import ShopItemThumb from '@/components/shop/ShopItemThumb';
import { formatPoint, getShopItemImage, SEASON_LABEL, withObjectParticle } from '@/components/shop/shopItemView';
import { cn } from '@/lib/utils';
import { PURCHASE_QUANTITY_MAX, PURCHASE_QUANTITY_MIN } from '@/mocks/shop';
import { colors } from '@/theme';

export type PurchaseStep = 'confirm' | 'complete';

interface PurchaseSheetProps {
  /** null 이면 닫힘 */
  item: ShopItem | null;
  step: PurchaseStep;
  /** 상점의 현재 계절 ("겨울 간식" 표기) */
  season: Season;
  pointBalance: number;
  isPurchasing: boolean;
  /** 구매 실패 안내 문구 */
  errorMessage: string | null;
  onClose: () => void;
  onConfirm: (quantity: number) => void;
  /** 구매 완료 후 마이룸으로 (간식 주기 / 가구 꾸미기) */
  onGoMyRoom: () => void;
}

/**
 * 구매 확인 → 구매 완료 바텀시트 (design/PointShop/PurchaseConfirm.png, PurchaseComplete.png).
 * 열릴 때마다 본문을 새로 마운트해서 수량을 1로 초기화한다.
 */
export default function PurchaseSheet({ item, onClose, isPurchasing, ...props }: PurchaseSheetProps) {
  // 구매 요청 중에는 뒤로가기·바깥 터치로 닫지 않는다
  const close = () => {
    if (!isPurchasing) onClose();
  };

  return (
    <Modal visible={item !== null} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      {item && <SheetBody item={item} onClose={close} isPurchasing={isPurchasing} {...props} />}
    </Modal>
  );
}

type SheetBodyProps = Omit<PurchaseSheetProps, 'item'> & { item: ShopItem };

function SheetBody({ item, step, onClose, ...props }: SheetBodyProps) {
  const insets = useSafeAreaInsets();
  const [slide] = useState(() => new Animated.Value(1));

  // 아래에서 올라오는 등장 애니메이션 (MoodRecordSheet 와 같은 방식)
  useEffect(() => {
    Animated.timing(slide, { toValue: 0, duration: 250, useNativeDriver: true }).start();
  }, [slide]);

  return (
    <View className="flex-1 justify-end">
      <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={onClose} className="absolute inset-0 bg-ink/40" />

      {/* Animated.View 에는 className 이 적용되지 않아 애니메이션만 맡기고 모양은 안쪽 View 에 준다 */}
      <Animated.View
        style={{ transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 600] }) }] }}
      >
        <View
          className="rounded-t-sheet bg-surface px-4 pt-6 ios:shadow-sheet android:elevation-sheet"
          // 하단 인셋은 기기마다 달라 className 으로 줄 수 없음
          style={{ paddingBottom: insets.bottom + 16 }}
        >
          {step === 'confirm' ? (
            <ConfirmContent item={item} onClose={onClose} {...props} />
          ) : (
            <CompleteContent item={item} onClose={onClose} onGoMyRoom={props.onGoMyRoom} />
          )}
        </View>
      </Animated.View>
    </View>
  );
}

function SheetButtons({
  secondaryLabel,
  primaryLabel,
  onSecondary,
  onPrimary,
  primaryDisabled = false,
  loading = false,
}: {
  secondaryLabel: string;
  primaryLabel: string;
  onSecondary: () => void;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  loading?: boolean;
}) {
  return (
    <View className="mt-6 flex-row gap-4">
      <Pressable
        accessibilityRole="button"
        onPress={onSecondary}
        disabled={loading}
        className="h-[48px] flex-1 items-center justify-center rounded-card border border-divider bg-surface active:opacity-70"
      >
        <Text className="font-noto-bold text-14 text-ink">{secondaryLabel}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: primaryDisabled, busy: loading }}
        onPress={onPrimary}
        disabled={primaryDisabled || loading}
        className={cn(
          'h-[48px] flex-1 items-center justify-center rounded-card border border-accent-blue bg-primary active:opacity-80',
          primaryDisabled && 'opacity-40',
        )}
      >
        {loading ? (
          <ActivityIndicator color={colors['on-primary']} />
        ) : (
          <Text className="font-noto-bold text-14 text-on-primary">{primaryLabel}</Text>
        )}
      </Pressable>
    </View>
  );
}

function StepButton({ label, symbol, disabled, onPress }: { label: string; symbol: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        'h-10 w-10 items-center justify-center rounded-full border border-divider bg-surface active:opacity-70',
        disabled && 'opacity-40',
      )}
    >
      {/* TODO: 아이콘 에셋이 들어오면 교체 */}
      <Text className="font-noto-medium text-18 text-primary">{symbol}</Text>
    </Pressable>
  );
}

function ConfirmContent({
  item,
  season,
  pointBalance,
  isPurchasing,
  errorMessage,
  onClose,
  onConfirm,
}: Omit<SheetBodyProps, 'step' | 'onGoMyRoom'>) {
  const [quantity, setQuantity] = useState(PURCHASE_QUANTITY_MIN);
  const isSnack = item.category === 'snack';
  const total = item.price * quantity;
  const remaining = pointBalance - total;
  const insufficient = remaining < 0;
  // 간식은 남는 포인트 안에서만 수량을 올릴 수 있다
  const maxQuantity = Math.max(
    PURCHASE_QUANTITY_MIN,
    Math.min(PURCHASE_QUANTITY_MAX, item.price > 0 ? Math.floor(pointBalance / item.price) : PURCHASE_QUANTITY_MAX),
  );

  const meta = isSnack
    ? `${SEASON_LABEL[item.season ?? season]} 간식 · ${STAT_LABELS.fullness} +${item.hungerRestore ?? 0}`
    : `${SEASON_LABEL[item.season ?? 'common']} 가구`;

  return (
    <View>
      <Text className="font-noto-bold text-20 text-ink" accessibilityRole="header">
        {withObjectParticle(item.name)} 살까요?
      </Text>

      <View className="mt-4 flex-row items-center gap-4">
        <ShopItemThumb
          image={getShopItemImage(item)}
          className="h-[76px] w-[76px] rounded-card border border-line"
          imageClassName="h-12 w-12"
        />
        <View className="flex-1">
          <Text className="font-noto-bold text-17 text-ink">{item.name}</Text>
          <Text className="font-noto text-12 text-accent-blue">{meta}</Text>
          {item.description && <Text className="font-noto text-12 text-ink-sub">{item.description}</Text>}
        </View>
      </View>

      {isSnack && (
        <View className="mt-4 flex-row items-center justify-between">
          <Text className="font-noto-medium text-15 text-ink">개수</Text>
          <View className="flex-row items-center gap-4">
            <StepButton
              label="개수 줄이기"
              symbol="−"
              disabled={quantity <= PURCHASE_QUANTITY_MIN || isPurchasing}
              onPress={() => setQuantity((prev) => Math.max(PURCHASE_QUANTITY_MIN, prev - 1))}
            />
            <Text className="min-w-6 text-center font-noto-bold text-17 text-ink" accessibilityLabel={`${quantity}개`}>
              {quantity}
            </Text>
            <StepButton
              label="개수 늘리기"
              symbol="+"
              disabled={quantity >= maxQuantity || isPurchasing}
              onPress={() => setQuantity((prev) => Math.min(maxQuantity, prev + 1))}
            />
          </View>
        </View>
      )}

      <View className="mt-4 gap-2 rounded-card border border-line bg-app px-4 py-3">
        <View className="flex-row items-center justify-between">
          <Text className="font-noto text-14 text-ink-sub">가격</Text>
          <Text className="font-noto-bold text-14 text-ink">{formatPoint(total)}</Text>
        </View>
        <View className="flex-row items-center justify-between">
          <Text className="font-noto text-14 text-ink-sub">사고 나서 남는 포인트</Text>
          <Text className={cn('font-noto-bold text-14', insufficient ? 'text-danger' : 'text-accent-blue')}>
            {insufficient ? `${formatPoint(-remaining)} 부족` : formatPoint(remaining)}
          </Text>
        </View>
      </View>

      {errorMessage && (
        <Text className="mt-3 font-noto text-12 text-danger" accessibilityLiveRegion="polite">
          {errorMessage}
        </Text>
      )}

      <SheetButtons
        secondaryLabel="취소"
        primaryLabel={insufficient ? '포인트가 부족해요' : `${formatPoint(total)}로 사기`}
        onSecondary={onClose}
        onPrimary={() => onConfirm(quantity)}
        primaryDisabled={insufficient}
        loading={isPurchasing}
      />
    </View>
  );
}

function CompleteContent({ item, onClose, onGoMyRoom }: Pick<SheetBodyProps, 'item' | 'onClose' | 'onGoMyRoom'>) {
  return (
    <View>
      <View className="items-center">
        <ShopItemThumb
          image={getShopItemImage(item)}
          highlighted
          className="h-[104px] w-[104px] rounded-card-lg"
          imageClassName="h-16 w-16"
        />
        <Text className="mt-5 font-noto-bold text-20 text-ink" accessibilityRole="header">
          {withObjectParticle(item.name)} 샀어요
        </Text>
        <Text className="mt-1 font-noto text-15 text-ink-sub">보유 아이템에 넣어 뒀어요!</Text>
      </View>

      <SheetButtons
        secondaryLabel="계속 둘러보기"
        primaryLabel={item.category === 'snack' ? '마이룸에서 주기' : '마이룸에서 꾸미기'}
        onSecondary={onClose}
        onPrimary={onGoMyRoom}
      />
    </View>
  );
}
