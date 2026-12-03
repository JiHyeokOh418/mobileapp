import { useMutation } from '@tanstack/react-query';
import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { getBundleOrigin } from 'expo/internal/bundle-origin';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';

import { exchangeMobileToken } from '@/apis/auth.api';
import { API_BASE_URL, ApiError, hasRequiredConsents } from '@/apis/client';
import type { SocialProvider } from '@/components/auth/SocialLoginButtons';
import { tokenStorage } from '@/lib/tokenStorage';
import useAuthStore from '@/stores/useAuthStore';

/** 로그인 후 백엔드가 돌려보낼 앱 딥링크 경로 (src/app/(auth)/auth/callback 이 받는다) */
const CALLBACK_PATH = 'auth/callback';

/**
 * 로그인 후 돌아올 앱 딥링크
 * - 개발 빌드·설치 앱: workspace://auth/callback, Expo Go: exp://{개발 서버}/--/auth/callback
 * - Android Expo Go(SDK 58)는 실행 환경을 bare로 알려 createURL이 workspace://auth/callback 을 만든다.
 *   Expo Go는 workspace:// 를 받지 못해 로그인 후 브라우저가 멈추므로, 개발 서버 주소로 exp:// 링크를 직접 만든다.
 * ponytail: expo 내부 함수(getBundleOrigin)를 쓴다. SDK를 올리면 Android Expo Go에서 다시 확인하고,
 *   expo-dev-client(개발 빌드)를 쓰게 되면 이 분기를 지운다 (그때는 workspace:// 가 맞다).
 */
function createRedirectUrl(): string {
  const url = Linking.createURL(CALLBACK_PATH);
  const origin = __DEV__ && Constants.expoGoConfig?.developer && url.startsWith('workspace://') ? getBundleOrigin() : null;
  if (!origin) return url;

  const { protocol, host } = new URL(origin);
  return `${protocol === 'https:' ? 'exps' : 'exp'}://${host}/--/${CALLBACK_PATH}`;
}

/** 백엔드가 딥링크로 넘기는 error 코드 → 사용자에게 보여줄 문구 */
const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  cancelled: '로그인을 취소했어요.',
  social_info_missing: '이메일 제공에 동의해야 가입할 수 있어요. 다시 시도해 주세요.',
  login_failed: '로그인 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.',
  doctor_account: '의사 웹으로 가입한 계정은 앱에서 쓸 수 없어요. 다른 소셜 계정으로 가입해 주세요.',
};
const DEFAULT_ERROR_MESSAGE = '로그인하지 못했어요. 잠시 후 다시 시도해 주세요.';
const EXPIRED_CODE_MESSAGE = '로그인 시간이 지났어요. 다시 시도해 주세요.';

/** 화면에 그대로 보여 줄 수 있는 로그인 실패 */
class SocialLoginError extends Error {
  name = 'SocialLoginError';
}

/** 쿼리 값은 배열일 수도 있어서 첫 번째 문자열만 꺼낸다 */
const firstParam = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/**
 * 소셜 로그인 흐름 (브라우저 → 백엔드 콜백 → 앱 딥링크 → 코드 교환)
 * @returns 로그인했으면 true, 사용자가 브라우저를 닫았으면 false
 */
async function runSocialLogin(provider: SocialProvider): Promise<boolean> {
  // 1) 2) 백엔드가 로그인 후 돌려보낼 딥링크 (개발 빌드 workspace://auth/callback, Expo Go exp://.../--/auth/callback)
  const redirectUrl = createRedirectUrl();
  const url = `${API_BASE_URL}/auth/${provider}?client=mobile&redirect_uri=${encodeURIComponent(redirectUrl)}`;

  // 3) 4) 인앱 브라우저로 제공자 로그인. 사용자가 닫으면 조용히 끝낸다
  const result = await WebBrowser.openAuthSessionAsync(url, redirectUrl);
  if (result.type !== 'success') return false;

  // 5) 딥링크의 code / error
  const { queryParams } = Linking.parse(result.url);
  const error = firstParam(queryParams?.error);
  const code = firstParam(queryParams?.code);
  if (error || !code) {
    throw new SocialLoginError(LOGIN_ERROR_MESSAGES[error ?? ''] ?? DEFAULT_ERROR_MESSAGE);
  }

  // 6) 1회용 코드 → 토큰 (1분 안에 한 번만 교환할 수 있다)
  let tokens;
  try {
    tokens = await exchangeMobileToken(code);
  } catch (exchangeError) {
    if (exchangeError instanceof ApiError && exchangeError.status === 401) throw new SocialLoginError(EXPIRED_CODE_MESSAGE);
    throw exchangeError;
  }
  await tokenStorage.setTokens(tokens);
  useAuthStore.getState().setLoggedIn(true);

  // 7) 필수 동의 전이면 약관 동의부터, 아니면 홈
  const completed = await hasRequiredConsents();
  useAuthStore.getState().setNeedsConsent(!completed);
  if (!completed) {
    router.push('/signup/terms');
  } else {
    router.replace('/home');
  }
  return true;
}

/**
 * 소셜 로그인(카카오·네이버·구글) 훅. 로그인 화면에서 쓴다. (한 번으로 가입·로그인이 함께 된다)
 * - 이동(약관 동의 / 홈)까지 이 훅이 처리한다.
 * - isPending 동안 버튼을 막아 중복 로그인을 막는다.
 */
export function useSocialLogin() {
  const mutation = useMutation({
    mutationFn: runSocialLogin,
    onError: (error) => console.warn('[useSocialLogin] login failed', error),
  });

  const login = (provider: SocialProvider) => {
    if (mutation.isPending) return;
    mutation.reset();
    mutation.mutate(provider);
  };

  let error: string | null = null;
  if (mutation.error) {
    error = mutation.error instanceof SocialLoginError ? mutation.error.message : DEFAULT_ERROR_MESSAGE;
  }

  return {
    login,
    isPending: mutation.isPending,
    /** 화면에 보여 줄 실패 문구 (없으면 null) */
    error,
  };
}
