import '@/global.css';

import {
  NotoSansKR_400Regular,
  NotoSansKR_500Medium,
  NotoSansKR_700Bold,
  useFonts,
} from '@expo-google-fonts/noto-sans-kr';
import { hasRequiredConsents } from '@/apis/client';
import ConsentPromptSheet from '@/components/common/ConsentPromptSheet';
import PointGainBanner from '@/components/common/PointGainBanner';
import AppSplash, { type BootTask } from '@/components/splash/AppSplash';
import { tokenStorage } from '@/lib/tokenStorage';
import ReactQueryProvider from '@/providers/ReactQueryProvider';
import useAuthStore from '@/stores/useAuthStore';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';

// 폰트 로딩이 끝날 때까지 네이티브 스플래시 유지 → 이후 AppSplash(애니메이션)로 이어진다
SplashScreen.preventAutoHideAsync();

/** 앱 시작 때 동의 확인을 기다리는 최대 시간 (네트워크가 느려도 스플래시가 길어지지 않게) */
const BOOT_CONSENT_TIMEOUT_MS = 3000;

/** 필수 동의 여부. 실패하거나 시간이 지나면 null */
const checkConsentsForBoot = () =>
  Promise.race([
    hasRequiredConsents().catch(() => null),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), BOOT_CONSENT_TIMEOUT_MS)),
  ]);

/**
 * 저장된 로그인 토큰 + 필수 동의 확인 → useAuthStore (index.tsx 가 이 결과로 /login, /signup/terms, /home 분기)
 * - 토큰이 만료됐으면 동의 확인 요청에서 client.ts 가 재발급하거나, 실패 시 토큰을 지우고 로그인으로 보낸다.
 * - 동의 확인이 실패·시간 초과면 막지 않고 홈으로 간다. (사용 중 403 CONSENT_REQUIRED 를 client.ts 가 다시 막는다)
 * - needsConsent 를 먼저 정하고 로그인 상태(isAuthChecked)를 마지막에 기록한다. (확인 전에 홈으로 분기하지 않게)
 * - SecureStore 를 읽지 못해도 확인은 끝난 것으로 처리한다 (로그인 화면으로)
 */
const checkSavedLogin: BootTask = async () => {
  let accessToken: string | null = null;
  try {
    accessToken = await tokenStorage.getAccessToken();
    if (accessToken) {
      useAuthStore.getState().setNeedsConsent((await checkConsentsForBoot()) === false);
      // 동의 확인 중 재발급에 실패했으면 client.ts 가 토큰을 지웠다 → 다시 읽는다
      accessToken = await tokenStorage.getAccessToken();
    }
  } finally {
    useAuthStore.getState().setLoggedIn(Boolean(accessToken));
  }
};

/**
 * 스플래시 동안 실행할 초기화 작업 (진행 바가 이 작업 수에 맞춰 차오른다).
 * TODO: 사용자 정보 prefetch 등이 준비되면 여기에 추가
 */
const BOOT_TASKS: readonly BootTask[] = [checkSavedLogin];

// Slot == Outlet
// 상태바 인셋은 각 화면의 ScreenContainer 에서 처리하므로 여기서는 SafeAreaView 로 감싸지 않는다.
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    NotoSansKR_400Regular,
    NotoSansKR_500Medium,
    NotoSansKR_700Bold,
    // 도감 표지 영문 제목 글꼴 (패키지 대신 파일로 넣음)
    Sniglet_800ExtraBold: require('@/assets/fonts/Sniglet_800ExtraBold.ttf'),
  });
  const [isSplashDone, setIsSplashDone] = useState(false);

  const isReady = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync();
    }
  }, [isReady]);

  const finishSplash = useCallback(() => setIsSplashDone(true), []);

  if (!isReady) {
    return null;
  }

  return (
    <ReactQueryProvider>
      <StatusBar style="dark" />
      {/* 화면은 스플래시 뒤에서 미리 그려 두고, 스플래시가 페이드 아웃되면 드러난다 */}
      {/* Slot 은 포커스된 화면만 그려서, 스택 화면으로 갔다 돌아오면 탭 상태가 초기화된다 → Stack 으로 탭을 아래에 유지 */}
      <Stack screenOptions={{ headerShown: false }}>
        {/* 하위 Stack 헤더의 뒤로 버튼 라벨(iOS)에 그룹명 '(tabs)' 가 보이지 않게 */}
        <Stack.Screen name="(tabs)" options={{ title: '뒤로' }} />
        {/* 약관 화면의 뒤로 가기는 로그아웃이라 iOS 스와이프 뒤로 가기를 막는다 (버튼·하드웨어 뒤로 가기는 화면에서 처리) */}
        <Stack.Screen name="(auth)/signup/terms/index" options={{ gestureEnabled: false }} />
        {/* 메뉴 위젯(S12)은 홈 위에 뜨는 바텀시트 */}
        <Stack.Screen name="(stack)/menu/index" options={{ presentation: 'transparentModal', animation: 'fade' }} />
        {/* 편의점은 진열대·버튼이 가장자리에서 튀어나오는 입장 연출이 있어, 화면 전환은 겹치지 않게 페이드만 */}
        <Stack.Screen name="(stack)/shop/index" options={{ animation: 'fade' }} />
        {/* 가구점은 검은 화면에서 밝아지며 걸어 들어가는 입장 연출이 있어, 화면 전환은 페이드만 */}
        <Stack.Screen name="(stack)/shop/furniture" options={{ animation: 'fade' }} />
      </Stack>
      {/* 일일목표를 달성하면 어느 화면에서든 위에서 내려오는 포인트 획득 배너 (src/lib/pointGain.ts 가 띄운다) */}
      <PointGainBanner />
      {/* 기능별 선택 동의가 없을 때 어느 화면에서든 뜨는 동의 팝업 (client.ts 가 연다) */}
      <ConsentPromptSheet />
      {!isSplashDone && <AppSplash tasks={BOOT_TASKS} onFinish={finishSplash} />}
    </ReactQueryProvider>
  );
}
