# 메인 탭 전환 연출 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 하단 탭(홈·대화·기록·마이룸) 이동에 구름/검정/화이트 전환 연출을 넣는다.

**Architecture:** `(tabs)/_layout.tsx` 가 `<Tabs>` 를 `TabTransitionProvider` 로 감싸고, Provider 가 화면 전체를 덮는 오버레이(구름·검정·흰막)를 그린다. 탭바와 마이룸 뒤로가기는 직접 이동하지 않고 `startTransition` 에 navigate 함수를 넘기며, Provider 가 화면이 완전히 덮인 순간에 그 함수를 실행한다. 마이룸 걸어 들어오기는 Provider 의 walk-in 플래그를 마이룸이 포커스 때 소비해서 재생한다.

**Tech Stack:** Expo SDK 58, expo-router `js-tabs`, react-native-reanimated 4.7 (`useSharedValue`/`withTiming`/`.get()/.set()`), react-native-worklets `scheduleOnRN`, react-native-svg 15, NativeWind.

**Spec:** `docs/superpowers/specs/2026-12-11-tab-transition-design.md`

## Global Constraints
- 스타일은 `className`. 애니메이션 값·인셋·화면 크기만 `style`. `StyleSheet.create` 금지
- 색은 `src/theme/tokens.js` 원본, JS 값은 `@/theme` 의 `colors`
- `any` 금지, 함수형 컴포넌트만, 새 라이브러리 추가 금지
- 시간: 구름 덮기 350ms / 빠지기 350ms, 화이트 페이드 250ms, 검정 페이드 300ms, 걸어 들어오기 ~1초(가구점 STEP 520ms×3 보다 짧게: STEP 340ms × bob [5,3,1], 시작 scale 0.94)
- 동작 줄이기(`useReducedMotion()`): 구름·흔들림·확대 없이 짧은 페이드(150ms 덮기/150ms 걷기)만
- 이 프로젝트엔 테스트 러너가 없다. 각 Task 검증 = `npx tsc --noEmit` + `npx eslint <파일>` + 안드로이드 에뮬레이터 수동 확인
- 작업 브랜치: `feat/tab-transition` (main 에서 분기). 커밋은 사용자가 요청할 때만

## Review Focus
- 연출 중 탭 연타 / 뒤로가기 연타 → 두 번째 요청은 무시되고 한 번만 이동 (Task 2: `busy` ref 가드)
- 이미 선택된 탭 재탭 → 연출 없이 기존 `tabPress` 이벤트만 (Task 3)
- `tabPress` 를 다른 곳에서 `preventDefault` 하면 연출도 시작하지 않음 (Task 3: emit 을 연출보다 먼저)
- 마이룸에 탭바가 아닌 경로(미션 `router.push('/my')`, 상점 `dismissTo('/my')`)로 들어오면 걸어 들어오기 없음 (Task 4: 플래그는 `toRoom` 에서만 세움)
- 마이페이지 탭(TABS 밖, index 4)에서 1·2·3 으로 가는 경우는 탭바가 그려지지 않으므로 탭바 경로가 아니지만, 혹시 호출되면 index 비교로 방향 결정(크래시 없음)

---

### Task 1: 구름 토큰 + `CloudSweep`

**Files:**
- Modify: `src/theme/tokens.js` (colors 에 추가)
- Create: `src/components/layout/transition/CloudSweep.tsx`

**Interfaces:**
- Produces:
  - tokens: `'cloud': '#FFFFFF'`, `'cloud-shade': '#E4F1FB'` (구름 아랫면 옅은 하늘색 그림자)
  - `export default function CloudSweep(props: { progress: SharedValue<number>; direction: TransitionDirection }): JSX.Element`
  - `export type TransitionDirection = 'ltr' | 'rtl'` (이 파일에서 export, Task 2·3 이 import)

- [ ] **Step 1:** tokens.js `colors` 에 두 색 추가 (주석: "탭 전환 구름 / 구름 아랫면 그림자"). tailwind.config.js 가 colors 를 그대로 쓰는지 확인하고, 아니면 등록
- [ ] **Step 2:** `CloudSweep` 구현
  - `pointerEvents="none"`, `absolute inset-0`
  - 화면 폭 W(`useWindowDimensions`)의 2배 폭 구름 띠 2겹(뒤: 크고 느림, 앞: 작고 빠름). 각 겹은 `Svg` 안에 겹친 `Circle`/`Ellipse` 로 뭉게구름 덩어리 여러 개 + 띠 중앙은 `Rect` 로 꽉 채워 progress 0.5 에서 화면이 빈틈없이 덮이게
  - 앞 겹은 `cloud-shade` 그림자 덩어리를 아래로 몇 dp 어긋나게 먼저 깔고 그 위에 `cloud`
  - translateX: progress 0 → 띠가 화면 밖(진입 쪽), 0.5 → 화면 정중앙을 덮음, 1 → 반대편 밖. `ltr` 는 왼쪽에서 들어와 오른쪽으로, `rtl` 은 반대. 뒤 겹은 같은 경로를 `interpolate` 로 약간 늦게(속도 차 = 깊이감)
- [ ] **Step 3:** `npx tsc --noEmit` / `npx eslint src/components/layout/transition src/theme/tokens.js` 통과
- [ ] **Step 4:** `npx expo start -c` (tokens 변경이라 캐시 초기화)

### Task 2: `TabTransitionProvider` + 레이아웃 연결

**Files:**
- Create: `src/components/layout/transition/TabTransitionProvider.tsx`
- Modify: `src/app/(tabs)/_layout.tsx`

**Interfaces:**
- Consumes: `CloudSweep`, `TransitionDirection` (Task 1)
- Produces:
  - `export type TransitionKind = 'cloud' | 'toRoom' | 'fromRoom'`
  - `export interface TransitionRequest { kind: TransitionKind; direction: TransitionDirection; navigate: () => void }`
  - `export function useTabTransition(): { startTransition: (req: TransitionRequest) => void; consumeWalkIn: () => boolean }`
  - `export default function TabTransitionProvider({ children }: { children: ReactNode })`

- [ ] **Step 1:** Provider 구현. 상태: `busy` ref(진행 중 새 요청 무시), `walkInPending` ref, 렌더용 `active` state(`{ kind, direction } | null`, 오버레이 마운트 여부), shared values `cloudProgress`, `whiteOpacity`, `blackOpacity`
  - 순서(덮인 시점에 `scheduleOnRN(navigate)`, 끝나면 `scheduleOnRN(finish)` 로 `active=null`, `busy=false`):
    - `cloud`: progress 0→0.5(350ms) → navigate → 0.5→1(350ms)
    - `fromRoom`: white 0→1(250ms) → progress 0→0.5(350ms, 방향 `ltr` 고정) → navigate → progress 0.5→1 과 white 1→0 동시(350ms)
    - `toRoom`: black 0→1(300ms) → `walkInPending=true` → navigate → black 1→0(300ms). 마이룸이 같은 시점에 걸어 들어오기를 시작
  - 동작 줄이기: kind 와 상관없이 흰(`cloud`/`fromRoom`) 또는 검정(`toRoom`) 막 150ms 덮기 → navigate → 150ms 걷기. `toRoom` 이어도 walkInPending 을 세워 마이룸이 판단(마이룸도 reduced 면 생략)
  - 오버레이는 `active` 일 때만 렌더, `absolute inset-0` + `pointerEvents="auto"`(연출 중 터치 차단), 그 안에 흰막·`CloudSweep`·검정막 순
  - `consumeWalkIn()`: 값 읽고 false 로 리셋해서 반환
  - navigate 가 throw 해도 finish 가 돌도록 try/finally
- [ ] **Step 2:** `_layout.tsx`: `<TabTransitionProvider>` 로 `<Tabs>` 감싸기 (Provider 루트는 `View className="flex-1"`, 오버레이가 탭바까지 덮음)
- [ ] **Step 3:** tsc / eslint 통과. 앱이 뜨고 탭 이동이 기존처럼 즉시 되는지(아직 호출부 없음) 확인

### Task 3: 탭바 → 전환 경유

**Files:**
- Modify: `src/components/layout/BottomTabBar.tsx` (`onPress`)

**Interfaces:**
- Consumes: `useTabTransition`, `TransitionRequest` (Task 2)
- Produces: `function getTabTransition(fromName: string, fromIndex: number, toName: string, toIndex: number): Pick<TransitionRequest, 'kind' | 'direction'>` (같은 파일, 비공개)
  - `toName === 'my'` → `{ kind: 'toRoom', direction: 'ltr' }`
  - `fromName === 'my'` → `{ kind: 'fromRoom', direction: 'ltr' }` (탭바는 마이룸에서 숨겨져 있어 실제론 안 쓰이지만 일관성)
  - 그 외 → `{ kind: 'cloud', direction: toIndex > fromIndex ? 'rtl' : 'ltr' }`

- [ ] **Step 1:** `onPress`: 기존처럼 `tabPress` 먼저 emit → `index !== state.index && !defaultPrevented` 일 때만 `startTransition({ ...getTabTransition(...), navigate: () => navigateToTab(route.key) })`
- [ ] **Step 2:** tsc / eslint 통과
- [ ] **Step 3:** 에뮬레이터: 홈→기록(구름 우→좌), 기록→대화(좌→우), 같은 탭 재탭(연출 없음), 연출 중 다른 탭 연타(무시), 홈→마이룸(검정 → 즉시 마이룸, 걸어 들어오기는 Task 4)

### Task 4: 마이룸 뒤로가기 + 걸어 들어오기

**Files:**
- Modify: `src/app/(tabs)/my.tsx` (`goBack` 151행 근처, `useFocusEffect` 추가, return 의 `FullBleedContainer` 자식 감싸기)

**Interfaces:**
- Consumes: `useTabTransition` (Task 2)

- [ ] **Step 1:** `goBack` 을 `startTransition({ kind: 'fromRoom', direction: 'ltr', navigate: () => { 기존 back/replace } })` 로 감싸기
- [ ] **Step 2:** 걸어 들어오기: shared values `walkY`(0), `walkScale`(1). `useFocusEffect` 에서 `consumeWalkIn()` 이 true 이고 `!reducedMotion` 이면 `walkScale` 0.94 로 set 후 `withTiming(1, ~1020ms, Easing.out(quad))`, `walkY` 는 bob [5,3,1] 을 STEP 340ms 반씩 `withSequence`. 블러 시 값 1/0 으로 리셋
  - `FullBleedContainer` 바로 안에 검정 배경 `Animated.View absolute inset-0 bg-black`(walkScale < 1 일 때만 opacity 1, 가구점 `walkBackdropStyle` 과 같은 방식) + 기존 자식 전체를 `Animated.View className="flex-1"` + walkStyle 로 감싸기
  - 상수는 파일 상단에 가구점처럼 이름 붙여 둔다(가구점 코드와 공유하지 않음)
- [ ] **Step 3:** tsc / eslint 통과
- [ ] **Step 4:** 에뮬레이터: 홈→마이룸(검정 → 걸어 들어오기), 마이룸 뒤로가기(흰 페이드 → 구름 좌→우 → 직전 탭), 상점 들어갔다 돌아오기(걸어 들어오기 없음), 미션에서 마이룸 진입(없음), 설정 > 접근성 > 애니메이션 제거 켜고 전부 페이드만인지
