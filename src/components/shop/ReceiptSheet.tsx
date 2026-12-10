import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PURCHASE_QUANTITY_MIN, type ShopItem } from "@/apis/shop.api";
import { STAT_LABELS } from "@/components/character/characterProfile";
import {
  formatPoint,
  getMaxPurchaseQuantity,
  getShopItemImage,
  withObjectParticle,
} from "@/components/shop/shopItemView";
import { cn } from "@/lib/utils";
import { colors } from "@/theme";

export type ReceiptStep = "confirm" | "complete";
/** 어느 가게의 영수증인지 (강조색만 다르고 흐름은 같다) */
export type ReceiptTone = "convenience" | "furniture";

/** 가게별 강조색 (제목·수량 버튼 글자·결제 버튼) */
const TONE_CLASS: Record<
  ReceiptTone,
  { title: string; step: string; primary: string }
> = {
  convenience: {
    title: "text-cvs-blue-deep",
    step: "text-cvs-blue",
    primary: "bg-cvs-blue",
  },
  furniture: {
    title: "text-furn-walnut-deep",
    step: "text-furn-walnut",
    primary: "bg-furn-walnut",
  },
};

/** 영수증이 아래에서 출력되듯 올라오는 시간 */
const PRINT_MS = 380;
/** 점선·톱니 개수 (화면 폭보다 넉넉하게, 넘치는 부분은 잘림) */
const DASH_COUNT = 48;
const TOOTH_COUNT = 32;
/** 상품 줄 오른쪽 바코드 줄무늬 굵기 (1 = 가는 줄, 2 = 굵은 줄, 3 = 두꺼운 줄). 장식이라 고정 패턴 */
const BARCODE = [
  3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 1, 3,
];

interface ReceiptSheetProps {
  /** null 이면 닫힘 */
  item: ShopItem | null;
  step: ReceiptStep;
  tone: ReceiptTone;
  /** 제목 아래 작은 글씨 (예: "마음 편의점 · 겨울 간식 코너") */
  storeLabel: string;
  pointBalance: number;
  isPurchasing: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onConfirm: (quantity: number) => void;
  /** 구매 완료 후 마이룸으로 (간식 주기 / 가구 놓기) */
  onGoMyRoom: () => void;
}

/**
 * 상점 구매 시트 (편의점·가구점 공용): 계산대에서 영수증이 출력되는 모양.
 * 확인(수량·합계·결제 후 잔액) → 결제 완료(빨간 도장). 수량·잔액 규칙은 가게 상관없이 같다 (getMaxPurchaseQuantity).
 * 하나만 가질 수 있는 상품(가구, unique)은 수량 줄 없이 1개.
 */
export default function ReceiptSheet({
  item,
  onClose,
  isPurchasing,
  ...props
}: ReceiptSheetProps) {
  // 결제 중에는 뒤로가기·바깥 터치로 닫지 않는다
  const close = () => {
    if (!isPurchasing) onClose();
  };
  return (
    <Modal
      visible={item !== null}
      transparent
      animationType="fade"
      onRequestClose={close}
      statusBarTranslucent
    >
      {item && (
        <ReceiptBody
          key={item.itemId}
          item={item}
          onClose={close}
          isPurchasing={isPurchasing}
          {...props}
        />
      )}
    </Modal>
  );
}

function ReceiptBody({
  item,
  step,
  tone,
  storeLabel,
  pointBalance,
  isPurchasing,
  errorMessage,
  onClose,
  onConfirm,
  onGoMyRoom,
}: Omit<ReceiptSheetProps, "item"> & { item: ShopItem }) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  // 완료 단계에서도 산 개수를 보여 주려고 수량을 본문에 둔다 (상품이 바뀌면 key 로 새로 마운트)
  const [quantity, setQuantity] = useState(PURCHASE_QUANTITY_MIN);

  const print = useSharedValue(reduceMotion ? 0 : 1);
  useEffect(() => {
    print.set(
      withTiming(0, { duration: PRINT_MS, easing: Easing.out(Easing.cubic) }),
    );
  }, [print]);
  const printStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: print.value * 520 }],
  }));

  return (
    <View className="flex-1 justify-end">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="닫기"
        onPress={onClose}
        className="absolute inset-0 bg-ink/40"
      />

      <Animated.View
        className="px-5"
        style={[{ paddingBottom: insets.bottom + 12 }, printStyle]}
      >
        <Teeth />
        <View className="bg-cvs-paper px-5 pb-5 pt-3">
          {step === "confirm" ? (
            <ConfirmReceipt
              item={item}
              tone={tone}
              storeLabel={storeLabel}
              pointBalance={pointBalance}
              quantity={quantity}
              setQuantity={setQuantity}
              isPurchasing={isPurchasing}
              errorMessage={errorMessage}
              onClose={onClose}
              onConfirm={onConfirm}
            />
          ) : (
            <CompleteReceipt
              item={item}
              tone={tone}
              quantity={quantity}
              onClose={onClose}
              onGoMyRoom={onGoMyRoom}
            />
          )}
        </View>
      </Animated.View>
    </View>
  );
}

/** 영수증 윗변 톱니 (출력기에서 뜯은 모양) */
function Teeth() {
  return (
    <View
      className="h-1.5 flex-row justify-center overflow-hidden"
      importantForAccessibility="no-hide-descendants"
    >
      {Array.from({ length: TOOTH_COUNT }, (_, i) => (
        <View
          key={i}
          className="mx-px mt-[3px] h-2.5 w-2.5 rotate-45 bg-cvs-paper"
        />
      ))}
    </View>
  );
}

/** 상품 줄 오른쪽 회색 바코드 (장식). 높이는 상품 그림(h-14)과 같다 */
function Barcode() {
  return (
    <View
      className="h-7 flex-row items-stretch gap-[1.5px]"
      importantForAccessibility="no-hide-descendants"
    >
      {BARCODE.map((w, i) => (
        <View
          key={i}
          className={cn(
            w === 3 ? "w-[3px]" : w === 2 ? "w-0.5" : "w-px",
            "bg-ink-sub/45",
          )}
        />
      ))}
    </View>
  );
}

/** 영수증 점선 */
function Dashes() {
  return (
    <View
      className="my-3 h-px flex-row gap-1 overflow-hidden"
      importantForAccessibility="no-hide-descendants"
    >
      {Array.from({ length: DASH_COUNT }, (_, i) => (
        <View key={i} className="h-px w-1.5 bg-cvs-paper-line" />
      ))}
    </View>
  );
}

function Row({
  label,
  value,
  strong,
  danger,
}: {
  label: string;
  value: string;
  strong?: boolean;
  danger?: boolean;
}) {
  return (
    <View className="flex-row items-center justify-between">
      <Text
        className={cn("font-noto text-ink-sub", strong ? "text-15" : "text-13")}
      >
        {label}
      </Text>
      <Text
        className={cn(
          "font-noto-bold",
          strong ? "text-18 text-ink" : "text-13 text-ink",
          danger && "text-danger",
        )}
      >
        {value}
      </Text>
    </View>
  );
}

function StepButton({
  label,
  symbol,
  tone,
  disabled,
  onPress,
}: {
  label: string;
  symbol: string;
  tone: ReceiptTone;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        "h-11 w-11 items-center justify-center rounded-md border border-cvs-paper-line active:opacity-70",
        disabled && "opacity-40",
      )}
    >
      <Text className={cn("font-noto-bold text-18", TONE_CLASS[tone].step)}>
        {symbol}
      </Text>
    </Pressable>
  );
}

function ReceiptButtons({
  tone,
  secondaryLabel,
  primaryLabel,
  onSecondary,
  onPrimary,
  primaryDisabled = false,
  loading = false,
}: {
  tone: ReceiptTone;
  secondaryLabel: string;
  primaryLabel: string;
  onSecondary: () => void;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  loading?: boolean;
}) {
  return (
    <View className="mt-4 flex-row gap-2.5">
      <Pressable
        accessibilityRole="button"
        onPress={onSecondary}
        disabled={loading}
        className="h-12 flex-1 items-center justify-center rounded-lg border border-cvs-paper-line active:opacity-70"
      >
        <Text className="font-noto-bold text-14 text-ink">
          {secondaryLabel}
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: primaryDisabled, busy: loading }}
        onPress={onPrimary}
        disabled={primaryDisabled || loading}
        className={cn(
          "h-12 flex-1 items-center justify-center rounded-lg active:opacity-80",
          TONE_CLASS[tone].primary,
          primaryDisabled && "opacity-40",
        )}
      >
        {loading ? (
          <ActivityIndicator color={colors["on-primary"]} />
        ) : (
          <Text className="font-noto-bold text-14 text-on-primary">
            {primaryLabel}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

interface ConfirmReceiptProps {
  item: ShopItem;
  tone: ReceiptTone;
  storeLabel: string;
  pointBalance: number;
  quantity: number;
  setQuantity: (update: (prev: number) => number) => void;
  isPurchasing: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onConfirm: (quantity: number) => void;
}

function ConfirmReceipt({
  item,
  tone,
  storeLabel,
  pointBalance,
  quantity,
  setQuantity,
  isPurchasing,
  errorMessage,
  onClose,
  onConfirm,
}: ConfirmReceiptProps) {
  const image = getShopItemImage(item);
  const total = item.price * quantity;
  const remaining = pointBalance - total;
  const insufficient = remaining < 0;
  const maxQuantity = getMaxPurchaseQuantity(item, pointBalance);
  const unique = item.ownershipType === "unique";

  return (
    <View>
      <Text
        className={cn(
          "text-center font-noto-bold text-15",
          TONE_CLASS[tone].title,
        )}
        accessibilityRole="header"
      >
        {withObjectParticle(item.name)} 살까요?
      </Text>
      <Text className="text-center font-noto text-11 text-ink-sub">
        {storeLabel}
      </Text>
      <Dashes />

      <View className="flex-row items-center gap-3">
        {image && (
          <Image source={image} resizeMode="contain" className="h-14 w-14" />
        )}
        <View className="flex-1">
          <Text className="font-noto-bold text-16 text-ink" numberOfLines={1}>
            {item.name}
          </Text>
          <Text className="font-noto text-12 text-ink-sub">
            {unique
              ? `하나만 가질 수 있어요 · ${formatPoint(item.price)}`
              : `${STAT_LABELS.fullness} +${item.hungerRestore ?? 0} · 개당 ${formatPoint(item.price)}`}
          </Text>
        </View>
        <Barcode />
      </View>

      {!unique && (
        <View className="mt-3 flex-row items-center justify-between">
          <Text className="font-noto-medium text-14 text-ink">개수</Text>
          <View className="flex-row items-center gap-3">
            <StepButton
              label="개수 줄이기"
              symbol="−"
              tone={tone}
              disabled={quantity <= PURCHASE_QUANTITY_MIN || isPurchasing}
              onPress={() =>
                setQuantity((prev) => Math.max(PURCHASE_QUANTITY_MIN, prev - 1))
              }
            />
            <Text
              className="min-w-7 text-center font-noto-bold text-17 text-ink"
              accessibilityLabel={`${quantity}개`}
            >
              {quantity}
            </Text>
            <StepButton
              label="개수 늘리기"
              symbol="+"
              tone={tone}
              disabled={quantity >= maxQuantity || isPurchasing}
              onPress={() =>
                setQuantity((prev) => Math.min(maxQuantity, prev + 1))
              }
            />
          </View>
        </View>
      )}

      <Dashes />
      <View className="gap-1">
        <Row label="합계" value={formatPoint(total)} strong />
        <Row label="보유 포인트" value={formatPoint(pointBalance)} />
        <Row
          label={insufficient ? "부족한 포인트" : "결제 후 남는 포인트"}
          value={
            insufficient ? formatPoint(-remaining) : formatPoint(remaining)
          }
          danger={insufficient}
        />
      </View>

      {errorMessage && (
        <Text
          className="mt-3 font-noto text-12 text-danger"
          accessibilityLiveRegion="polite"
        >
          {errorMessage}
        </Text>
      )}

      <ReceiptButtons
        tone={tone}
        secondaryLabel="취소"
        primaryLabel={
          insufficient ? "포인트가 부족해요" : `${formatPoint(total)} 결제`
        }
        onSecondary={onClose}
        onPrimary={() => onConfirm(quantity)}
        primaryDisabled={insufficient}
        loading={isPurchasing}
      />
    </View>
  );
}

function CompleteReceipt({
  item,
  tone,
  quantity,
  onClose,
  onGoMyRoom,
}: {
  item: ShopItem;
  tone: ReceiptTone;
  quantity: number;
  onClose: () => void;
  onGoMyRoom: () => void;
}) {
  const image = getShopItemImage(item);
  const unique = item.ownershipType === "unique";
  const bought = unique ? item.name : `${item.name} ${quantity}개`;
  return (
    <View>
      <View
        className="items-center"
        accessible
        accessibilityRole="header"
        accessibilityLabel={`결제 완료. ${withObjectParticle(bought)} 샀어요`}
      >
        <View className="h-24 w-full items-center justify-center">
          {image && (
            <Image source={image} resizeMode="contain" className="h-20 w-20" />
          )}
          {/* 빨간 결제 완료 도장 */}
          <View className="absolute right-6 top-1 h-[68px] w-[68px] rotate-[-14deg] items-center justify-center rounded-full border-[3px] border-cvs-sticker">
            <Text className="font-noto-bold text-13 text-cvs-sticker">
              결제
            </Text>
            <Text className="-mt-1 font-noto-bold text-13 text-cvs-sticker">
              완료
            </Text>
          </View>
        </View>
        <Text className="mt-1 font-noto-bold text-17 text-ink">{bought}</Text>
        <Text className="font-noto text-13 text-ink-sub">
          {unique
            ? "마이룸 가방으로 배송했어요!"
            : "보유 아이템에 넣어 뒀어요!"}
        </Text>
      </View>
      <Dashes />
      <ReceiptButtons
        tone={tone}
        secondaryLabel="계속 둘러보기"
        primaryLabel={unique ? "마이룸에 놓기" : "마이룸에서 주기"}
        onSecondary={onClose}
        onPrimary={onGoMyRoom}
      />
    </View>
  );
}
