import { useQueryClient } from '@tanstack/react-query';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Alert, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import type { BagItem } from '@/apis/bag.api';
import type { InteractionResponse } from '@/apis/interaction.api';
import { getLevelUpEffect, type LevelUpEffect } from '@/components/character/characterAnim';
import { DEFAULT_CHARACTER_LAYERS, DEFAULT_CHARACTER_NAME } from '@/components/character/characterProfile';
import { BASIC_ITEM_IDS, getFurnitureKey, isBasicItem } from '@/components/item/itemAssets';
import FullBleedContainer from '@/components/layout/FullBleedContainer';
import { useTabTransition } from '@/components/layout/transition/TabTransitionProvider';
import { getCareEffect, type CareEffect } from '@/components/myroom/CareBurst';
import CareActionRow from '@/components/myroom/CareActionRow';
import CareSheet from '@/components/myroom/CareSheet';
import InventoryPanel from '@/components/myroom/InventoryPanel';
import ItemUseSheet, { type InteractionTarget, type ItemUseStep } from '@/components/myroom/ItemUseSheet';
import AccountLevelUpOverlay, { type AccountLevelUp } from '@/components/myroom/AccountLevelUpOverlay';
import LevelUpOverlay from '@/components/myroom/LevelUpOverlay';
import RoomStage, { type RoomSelection } from '@/components/myroom/RoomStage';
import RoomBottomStrip, { useRoomBottomInset } from '@/components/myroom/RoomBottomStrip';
import RoomTopOverlay from '@/components/myroom/RoomTopOverlay';
import { useBagQuery } from '@/hooks/useBag';
import { CHARACTER_QUERY_KEY, useCharacter } from '@/hooks/useCharacter';
import { getInteractionErrorMessage, useItemUseMutation, usePlayMutation } from '@/hooks/useInteraction';
import {
  isAlreadyRemovedError,
  toFurniturePlacements,
  usePlacementsQuery,
  useRemoveFurnitureMutation,
} from '@/hooks/usePlacement';
import { usePointSummary } from '@/hooks/usePoints';
import { useRoomSheet } from '@/hooks/useRoomSheet';
import { useShopQuery } from '@/hooks/useShop';
import { usePointGainHold } from '@/lib/pointGain';
import { careActions, type CareActionId } from '@/constants/myroom';
import { layout } from '@/theme';

const ITEM_USE_ERROR_FALLBACK = '사용하지 못했어요. 잠시 후 다시 시도해 주세요.';
const PLAY_ERROR_FALLBACK = '놀아주지 못했어요. 잠시 후 다시 시도해 주세요.';

/**
 * 탭바로 들어올 때 걸어 들어오기 연출 (가구점 입장과 같은 방식, 탭 이동이라 더 짧게).
 * 걸음마다 위아래로 흔들리며(점점 작게) 방이 살짝 작은 크기에서 원래 크기로 다가온다
 */
const WALK_STEP_MS = 340;
const WALK_STEP_BOBS = [5, 3, 1];
const WALK_MS = WALK_STEP_MS * WALK_STEP_BOBS.length;
const WALK_START_SCALE = 0.94;
const walkBobEasing = Easing.inOut(Easing.quad);

interface SheetState {
  target: InteractionTarget;
  step: ItemUseStep;
  result: InteractionResponse | null;
  levelBefore: number | null;
}

// 화면-14 마이룸
// 레이어 순서(아래 → 위): 방 장면 → 상단 오버레이 → 하단 시트 → 연출·결과 시트
// 탭바는 그리지 않는다(BottomTabBar 의 HIDDEN_ROUTES). 나갈 때는 위쪽 뒤로 가기 버튼
export default function My() {
  const roomBottomInset = useRoomBottomInset();
  const {
    isInventoryOpen,
    isSheetMeasured,
    sheetTranslateY,
    stageOffset,
    onSheetContentLayout,
    toggleInventory,
    closeInventory,
    openInventory,
  } = useRoomSheet();
  const pointBalance = usePointSummary().data?.pointBalance ?? null;
  // 계정 레벨은 상점 응답에만 온다 (백엔드에 진행률 필드가 생기면 바꿀 것, TODO 4번)
  const shop = useShopQuery().data;
  const accountLevel = shop?.accountLevel ?? null;
  // 불러오기 전에는 기본 모습만 그리고, 정보 카드는 숨긴다
  const character = useCharacter().data ?? null;
  const allBagItems = useBagQuery().data?.items ?? [];
  // 기본 씻기기·먹이기(id 1, 2), 다 쓴(0개) 아이템, 방에 놓은 가구는 가방에 표시하지 않는다
  // (놓은 가구는 사용자 흐름상 "소모"로 본다. 서버 수량은 그대로이고, 배치 해제하면 다시 보인다)
  const bagItems = allBagItems.filter(
    (item) => !isBasicItem(item.itemId) && item.quantity > 0 && !(item.category === 'furniture' && item.placed),
  );
  const placements = usePlacementsQuery().data?.placements ?? [];
  const furnitures = toFurniturePlacements(placements);
  const itemUse = useItemUseMutation();
  const play = usePlayMutation();
  const removeFurniture = useRemoveFurnitureMutation();
  const isRequesting = itemUse.isPending || play.isPending;
  const [sheet, setSheet] = useState<SheetState | null>(null);
  // 성장 연출. 있으면 결과 시트보다 먼저 보여 주고, 닫으면 결과 시트가 이어서 열린다
  const [levelUp, setLevelUp] = useState<LevelUpEffect | null>(null);
  // 계정 레벨업 연출 (성장 연출 다음, 결과 시트보다 먼저). 끝날 때까지 상단 알약은 이전 레벨을 보여 준다
  const [accountLevelUp, setAccountLevelUp] = useState<AccountLevelUp | null>(null);
  const closeAccountLevelUp = useCallback(() => setAccountLevelUp(null), []);
  const levelPillRef = useRef<ComponentRef<typeof View>>(null);
  // 돌봄 "짠!" 연출 (성공 직후, 성장 연출·결과 시트보다 먼저). 동작 줄이기 설정이면 건너뛴다
  const [careEffect, setCareEffect] = useState<CareEffect | null>(null);
  const endCareEffect = useCallback(() => setCareEffect(null), []);
  const reduceMotion = useReducedMotion();
  // 가방이 열린 채로 돌봄을 하면 연출이 끝날 때까지 가방을 닫아 둔다 ("짠!" 연출이 올라온 시트에 가려지지 않게).
  // 닫히는 동안(isBagClosing)은 연출·결과 창을 미뤘다가, 다 닫히면 시작한다. 결과 창을 닫으면 다시 연다
  const [isBagClosing, setIsBagClosing] = useState(false);
  const reopenBagRef = useRef(false);
  const bagCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 요청 성공 콜백은 요청할 때의 렌더를 잡고 있으므로, 응답 시점의 가방 상태는 ref 로 읽는다
  const isInventoryOpenRef = useRef(isInventoryOpen);
  useEffect(() => {
    isInventoryOpenRef.current = isInventoryOpen;
  }, [isInventoryOpen]);
  // 결과 시트·연출(Modal)이 떠 있는 동안은 포인트 획득 배너를 기다리게 한다 (Modal 아래에 가려지므로)
  usePointGainHold(
    sheet !== null || levelUp !== null || accountLevelUp !== null || careEffect !== null || isBagClosing,
  );
  // 연출이 끝나는 타이머가 다시 그려질 때마다 초기화되지 않게 함수를 고정한다
  const closeLevelUp = useCallback(() => setLevelUp(null), []);
  // 방에서 터치로 고른 가구·마음이 (그 아래에 옮기기·배치 해제 버튼)
  const [selection, setSelection] = useState<RoomSelection | null>(null);
  // 상점 구매 완료 → "마이룸에서 주기/꾸미기" 로 오면 bag=open
  const { bag } = useLocalSearchParams<{ bag?: string }>();

  // 포만감·청결도는 서버가 조회할 때마다 지난 시간만큼 줄여서 내려 준다.
  // 탭 화면은 다시 마운트되지 않고 캐시(5분)도 남아 있으므로, 다시 들어올 때마다 캐릭터를 다시 불러온다 (첫 진입은 useCharacter 가 처리)
  const queryClient = useQueryClient();
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      void queryClient.invalidateQueries({ queryKey: CHARACTER_QUERY_KEY });
    }, [queryClient]),
  );

  // 다른 화면으로 나가면 선택을 푼다 (배치 화면에서 돌아왔을 때 버튼이 남아 있지 않게)
  useFocusEffect(useCallback(() => () => setSelection(null), []));

  // 연출 도중 다른 화면으로 나가면 가방을 다시 열지 않는다 (나가면 가방은 닫힘으로 초기화된다)
  useFocusEffect(
    useCallback(
      () => () => {
        if (bagCloseTimer.current) clearTimeout(bagCloseTimer.current);
        bagCloseTimer.current = null;
        setIsBagClosing(false);
        reopenBagRef.current = false;
      },
      [],
    ),
  );

  useEffect(() => {
    if (bag !== 'open') return;
    openInventory();
    // 한 번만 열고 지워서, 다음에 탭으로 들어올 때는 닫힌 상태로 시작한다
    router.setParams({ bag: undefined });
  }, [bag, openInventory]);

  const { startTransition, consumeWalkIn } = useTabTransition();

  // 나갈 때: 하얗게 바래고 구름(좌→우)이 덮은 뒤 이동한다
  const goBack = () => {
    startTransition({
      kind: 'fromRoom',
      direction: 'ltr',
      navigate: () => {
        if (router.canGoBack()) router.back();
        else router.replace('/home');
      },
    });
  };

  // 탭바로 들어왔을 때만 걸어 들어오기 (상점·미션 등에서 돌아올 때는 없음). 동작 줄이기 설정이면 생략
  const walkY = useSharedValue(0);
  const walkScale = useSharedValue(1);
  useFocusEffect(
    useCallback(() => {
      if (consumeWalkIn() && !reduceMotion) {
        walkScale.set(WALK_START_SCALE);
        walkScale.set(withTiming(1, { duration: WALK_MS, easing: Easing.out(Easing.quad) }));
        walkY.set(
          withSequence(
            ...WALK_STEP_BOBS.flatMap((bob) => [
              withTiming(bob, { duration: WALK_STEP_MS / 2, easing: walkBobEasing }),
              withTiming(0, { duration: WALK_STEP_MS / 2, easing: walkBobEasing }),
            ]),
          ),
        );
      }
      return () => {
        walkScale.set(1);
        walkY.set(0);
      };
    }, [consumeWalkIn, reduceMotion, walkScale, walkY]),
  );
  const walkStyle = useAnimatedStyle(() => ({ transform: [{ translateY: walkY.get() }, { scale: walkScale.get() }] }));
  // 방이 다 다가오기 전까지만 가장자리 뒤를 검게 (검게 어두워졌다 밝아지는 전환과 이어지게)
  const walkBackdropStyle = useAnimatedStyle(() => ({ opacity: walkScale.get() < 1 ? 1 : 0 }));

  /**
   * 계정 레벨이 올랐으면 연출 내용. 간식이 열리는 레벨(5·10·15)이면 지금 계절 간식을 같이 넘긴다
   * (상점 캐시의 unlockLevel 이 (이전 레벨, 새 레벨] 인 지금 계절 간식)
   */
  const getAccountLevelUp = (before: number | null, result: InteractionResponse): AccountLevelUp | null => {
    if (!result.accountLevelUp || before === null || result.accountLevel <= before) return null;
    const unlockedSnack =
      shop?.items
        .filter(
          (item) =>
            item.category === 'snack' &&
            item.season === shop.season &&
            item.unlockLevel != null &&
            item.unlockLevel > before &&
            item.unlockLevel <= result.accountLevel,
        )
        .at(-1) ?? null;
    return { from: before, to: result.accountLevel, unlockedSnack, season: shop?.season ?? null };
  };

  /** 해금 카드의 "상점 가기": 연출이 닫힌 뒤 결과 시트는 건너뛰고 상점으로 */
  const goShopFromUnlock = () => {
    reopenBagRef.current = false;
    closeSheet();
    router.push('/shop');
  };

  /** 가방이 열려 있으면 닫고, 다 닫힐 때까지(시트 애니메이션 시간) 연출을 미룬다 */
  const hideBagForEffects = () => {
    if (!isInventoryOpenRef.current) return;
    reopenBagRef.current = true;
    setSelection(null);
    closeInventory();
    setIsBagClosing(true);
    if (bagCloseTimer.current) clearTimeout(bagCloseTimer.current);
    bagCloseTimer.current = setTimeout(() => {
      bagCloseTimer.current = null;
      setIsBagClosing(false);
    }, layout.room.sheetAnimationMs);
  };

  /**
   * 요청 성공 → 결과 시트를 연다. "짠!" 연출 → 성장 연출 → 계정 레벨업 연출 → 결과 시트 순서
   * (before = 요청 전 레벨·꽃, statsBefore = 요청 전 배고픔·꼬질함: 연출에서 오른 만큼을 보여 준다)
   */
  const showResult = (
    target: InteractionTarget,
    result: InteractionResponse,
    levelBefore: number | null,
    flowerBefore: number | null,
    accountLevelBefore: number | null,
    statsBefore: { hunger: number; dirtiness: number } | null,
  ) => {
    hideBagForEffects();
    if (!reduceMotion) setCareEffect(getCareEffect(target, result, statsBefore));
    setLevelUp(levelBefore === null ? null : getLevelUpEffect(levelBefore, result.characterLevel, flowerBefore));
    setAccountLevelUp(getAccountLevelUp(accountLevelBefore, result));
    setSheet({ target, step: 'complete', result, levelBefore });
  };

  /** 아이템 사용 요청. 성공하면 결과 단계로 시트를 연다 (가방·캐릭터 갱신은 훅에서) */
  const requestItemUse = (item: BagItem, onError?: (message: string) => void) => {
    const levelBefore = character?.level ?? null;
    const flowerBefore = character?.flowerId ?? null;
    const accountLevelBefore = accountLevel;
    const statsBefore = character ? { hunger: character.hunger, dirtiness: character.dirtiness } : null;
    itemUse.mutate(
      { itemId: item.itemId },
      {
        onSuccess: (result) =>
          showResult({ kind: 'item', item }, result, levelBefore, flowerBefore, accountLevelBefore, statsBefore),
        onError: (error) => onError?.(getInteractionErrorMessage(error, ITEM_USE_ERROR_FALLBACK)),
      },
    );
  };

  /** 놀아주기 요청. 하루 횟수 초과는 서버가 400 으로 막고, 그 문구를 그대로 보여 준다 */
  const requestPlay = (label: string) => {
    const levelBefore = character?.level ?? null;
    const flowerBefore = character?.flowerId ?? null;
    const accountLevelBefore = accountLevel;
    const statsBefore = character ? { hunger: character.hunger, dirtiness: character.dirtiness } : null;
    play.mutate(undefined, {
      onSuccess: (result) =>
        showResult({ kind: 'play' }, result, levelBefore, flowerBefore, accountLevelBefore, statsBefore),
      onError: (error) => Alert.alert(label, getInteractionErrorMessage(error, PLAY_ERROR_FALLBACK)),
    });
  };

  // 간식주기·씻기기(기본 아이템 id 2, 1)·놀아주기는 확인 없이 바로 요청하고, 실패하면 안내만 띄운다
  const onPressCareAction = (id: CareActionId) => {
    // 연출 중에는 다음 돌봄을 받지 않는다 (연출이 끝나면 결과 시트가 이어서 열린다)
    if (isRequesting || careEffect || isBagClosing) return;
    const label = careActions.find((action) => action.id === id)?.label ?? '';
    if (id === 'play') {
      requestPlay(label);
      return;
    }
    const itemId = id === 'snack' ? BASIC_ITEM_IDS.feed : BASIC_ITEM_IDS.wash;
    // 가방 응답에 기본 아이템 정보가 있으면 쓰고, 아직 못 불러왔으면 버튼 정보로 대신한다
    const item: BagItem = allBagItems.find((bagItem) => bagItem.itemId === itemId) ?? {
      itemId,
      name: label,
      category: id === 'snack' ? 'snack' : 'care',
      quantity: 0,
      placed: false,
    };
    requestItemUse(item, (message) => Alert.alert(label, message));
  };

  // 가방 아이템은 상세 + 사용하기 시트를 먼저 연다
  const onPressItem = (itemId: number) => {
    const item = bagItems.find((bagItem) => bagItem.itemId === itemId);
    if (!item) return;
    itemUse.reset();
    setSheet({ target: { kind: 'item', item }, step: 'confirm', result: null, levelBefore: null });
  };

  const closeSheet = () => {
    setSheet(null);
    itemUse.reset();
    play.reset();
  };

  /** 결과 창을 닫을 때, 연출 때문에 닫아 둔 가방이면 다시 연다 (창이 사라지는 동안 같이 올라온다) */
  const onCloseItemUseSheet = () => {
    const reopen = sheet?.step === 'complete' && reopenBagRef.current;
    closeSheet();
    if (reopen) {
      reopenBagRef.current = false;
      openInventory();
    }
  };

  // 가구는 시트를 닫고 배치 화면으로 (탭바·시트 없이 방 장면만)
  const onPlaceFurniture = (item: BagItem) => {
    closeSheet();
    router.push({ pathname: '/furniture-place', params: { itemId: String(item.itemId) } });
  };

  // 가방을 열고 닫을 때는 선택을 푼다 (장면이 위로 밀려 버튼 위치가 어긋나지 않게)
  const onToggleInventory = () => {
    // 연출 중에는 가방을 열지 않는다 (연출이 다시 가려지지 않게. 결과 창을 닫으면 알아서 열린다)
    if (isBagClosing || careEffect) return;
    setSelection(null);
    toggleInventory();
  };

  /** 고른 가구의 아이템 id (가구는 종류마다 1개뿐이라 에셋 키로 찾는다) */
  const selectedItemId =
    selection?.kind === 'furniture'
      ? (placements.find((placement) => getFurnitureKey(placement.itemId) === selection.key)?.itemId ?? null)
      : null;

  // 초록 버튼: 배치 화면으로 (가구는 지금 자리에서, 마음이는 지금 위치에서 시작)
  const onPressMove = () => {
    if (selection?.kind === 'mascot') {
      router.push({ pathname: '/furniture-place', params: { target: 'mascot' } });
    } else if (selectedItemId !== null) {
      router.push({ pathname: '/furniture-place', params: { itemId: String(selectedItemId) } });
    }
  };

  // 빨강 버튼: 배치 해제 → 방에서 사라지고 가방에 다시 보인다. 이미 빠져 있으면(404) 조용히 넘어간다
  const onPressRemove = () => {
    if (selectedItemId === null) return;
    removeFurniture.mutate(selectedItemId, {
      onSuccess: () => setSelection(null),
      onError: (error) => {
        setSelection(null);
        if (!isAlreadyRemovedError(error)) Alert.alert('가방에 넣지 못했어요', '잠시 후 다시 시도해 주세요.');
      },
    });
  };

  return (
    <FullBleedContainer>
      <Animated.View pointerEvents="none" className="absolute inset-0 bg-black" style={walkBackdropStyle} />
      {/* 방 전체: 탭바로 들어올 때 걸음 흔들림·다가가기 (애니메이션 값이라 style) */}
      <Animated.View className="flex-1" style={walkStyle}>
        {/* 방·시트는 홈 표시줄 자리 위에서 끝난다 */}
        <View className="flex-1 overflow-hidden" style={{ marginBottom: roomBottomInset }}>
          <RoomStage
            mascotName={character?.name ?? DEFAULT_CHARACTER_NAME}
            character={character ?? DEFAULT_CHARACTER_LAYERS}
            mascotPosition={character?.position ?? null}
            furnitures={furnitures}
            offsetY={stageOffset}
            // 가방이 열려 있을 때는 방을 고를 수 없다 (가방 패널을 쓰는 중)
            selection={isInventoryOpen ? null : selection}
            onSelect={isInventoryOpen ? undefined : setSelection}
            onPressMove={onPressMove}
            onPressRemove={onPressRemove}
            actionsDisabled={removeFurniture.isPending}
            // 가방이 다 닫힌 뒤에 시작한다
            careEffect={isBagClosing ? null : careEffect}
            onCareEffectDone={endCareEffect}
          />

          <RoomTopOverlay
            points={pointBalance}
            // 계정 레벨업 연출이 끝날 때까지는 이전 레벨 (숫자는 연출 속 알약에서 바뀐다)
            accountLevel={accountLevelUp ? accountLevelUp.from : accountLevel}
            levelPillRef={levelPillRef}
            mascot={character}
            onPressBack={goBack}
            onPressShop={() => router.push('/shop')}
            onPressBook={() => router.push('/collection')}
          />

          <CareSheet translateY={sheetTranslateY} visible={isSheetMeasured} onContentLayout={onSheetContentLayout}>
            <CareActionRow
              actions={careActions}
              isInventoryOpen={isInventoryOpen}
              onPressAction={onPressCareAction}
              onPressBag={onToggleInventory}
            />
            {/* 가방 패널은 항상 그려 두고(높이 측정·애니메이션용), 닫혀 있을 때는 화면 밖이라 스크린리더에서 숨긴다 */}
            <View
              accessibilityElementsHidden={!isInventoryOpen}
              importantForAccessibility={isInventoryOpen ? 'auto' : 'no-hide-descendants'}
            >
              <InventoryPanel items={bagItems} onClose={closeInventory} onPressItem={onPressItem} />
            </View>
          </CareSheet>
        </View>

        <RoomBottomStrip />

        {/* "짠!" 연출이 끝난 뒤에 */}
        <LevelUpOverlay effect={careEffect || isBagClosing ? null : levelUp} onClose={closeLevelUp} />

        {/* 성장 연출 다음 → 결과 시트 전 */}
        <AccountLevelUpOverlay
          effect={levelUp || careEffect || isBagClosing ? null : accountLevelUp}
          anchorRef={levelPillRef}
          onDone={closeAccountLevelUp}
          onPressShop={goShopFromUnlock}
        />

        <ItemUseSheet
          // 가방이 닫히는 중·성장·계정 레벨업 연출 중에는 숨겨 두었다가 연출이 끝나면 연다
          target={levelUp || accountLevelUp || careEffect || isBagClosing ? null : (sheet?.target ?? null)}
          step={sheet?.step ?? 'confirm'}
          result={sheet?.result ?? null}
          character={character}
          isUsing={isRequesting}
          errorMessage={
            sheet?.step === 'confirm' && itemUse.isError
              ? getInteractionErrorMessage(itemUse.error, ITEM_USE_ERROR_FALLBACK)
              : null
          }
          onClose={onCloseItemUseSheet}
          onConfirm={() => sheet?.target.kind === 'item' && requestItemUse(sheet.target.item)}
          onPlaceFurniture={onPlaceFurniture}
        />
      </Animated.View>
    </FullBleedContainer>
  );
}
