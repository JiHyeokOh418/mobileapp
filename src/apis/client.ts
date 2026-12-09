/**
 * 백엔드 공통 fetch 래퍼.
 * - 응답 래퍼 { success, message, data } 를 풀어서 data 만 돌려준다. (.claude/rule/backend_api.md 공통 사항)
 * - 실패하면 ApiError(status, detail) 를 던진다.
 * - 로그인 토큰(src/lib/tokenStorage.ts)이 있으면 Authorization: Bearer 헤더로 보낸다. (앱은 쿠키 인증을 쓰지 않는다)
 * - 토큰을 보냈는데 401 이면 POST /auth/refresh 로 재발급 1번 → 원래 요청을 1번 다시 보낸다.
 *   재발급에 실패하면 토큰을 지우고 로그인 화면으로 보낸다.
 * - 403 CONSENT_REQUIRED: 필수 동의가 없으면 약관 화면으로 보내고, 기능별 선택 동의가 없으면 동의 팝업을 띄운다.
 *   (어느 쪽이든 ApiError 는 그대로 던져 화면이 실패 상태를 그린다)
 */
import { router } from 'expo-router';

import type { MyConsents, RefreshRequest, RefreshResponse } from '@/apis/auth.api';
import { CONSENT_REQUIRED_PREFIX } from '@/lib/consents';
import { tokenStorage } from '@/lib/tokenStorage';
import { queryClient } from '@/providers/ReactQueryProvider';
import useAuthStore from '@/stores/useAuthStore';
import useConsentPromptStore from '@/stores/useConsentPromptStore';
import useSignupStore from '@/stores/useSignupStore';

/** 에뮬레이터에서는 10.0.2.2 가 PC 의 localhost. 실기기는 .env 의 EXPO_PUBLIC_BACKEND_URL 로 PC IP(또는 터널 주소) 지정 */
export const API_BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL ?? 'http://10.0.2.2:10000';

/** 토큰 재발급 경로 (이 요청 자체는 401 이어도 재시도하지 않는다) */
const REFRESH_PATH = '/auth/refresh';

/** 동의 API 경로 (이 요청들은 403 CONSENT_REQUIRED 처리를 하지 않는다 → 무한 반복 방지) */
const CONSENTS_PATH = '/consents';


interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T | null;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly detail: string,
  ) {
    super(`[${status}] ${detail}`);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  query?: Record<string, string | number | undefined>;
  body?: unknown;
}


/**
 * FastAPI 에러 응답의 detail 을 문자열로 꺼낸다.
 * - 문자열(예: 400 "아직 배고프지 않아요")은 그대로 → 화면에 바로 보여 줄 수 있다
 * - 입력 검증 실패(422)처럼 배열·객체면 JSON 문자열로
 * - detail 이 없으면 HTTP 상태 문구
 */
function toErrorDetail(json: unknown, fallback: string): string {
  if (json === null || typeof json !== 'object' || !('detail' in json)) return fallback;
  const { detail } = json;
  if (typeof detail === 'string') return detail;
  return detail === undefined || detail === null ? fallback : JSON.stringify(detail);
}
/** 요청 1번 보내기 (accessToken 이 있으면 Bearer 헤더) */
function send(url: string, method: string, body: unknown, accessToken: string | null) {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  return fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/** 진행 중인 재발급 (여러 요청이 동시에 401 이어도 /auth/refresh 는 한 번만 부른다) */
let refreshing: Promise<string | null> | null = null;

/**
 * refreshToken → 새 accessToken 저장. 실패하면 null
 * - 응답에 refreshToken 이 있으면(회전 켜짐: 새 값 / 꺼짐: 같은 값) 둘 다 저장한다.
 *   회전이 켜지면 옛 refreshToken 은 다시 쓸 수 없으므로 반드시 새 값으로 바꿔 둬야 한다.
 * - 없으면(예전 서버) accessToken 만 저장하고 refreshToken 은 그대로 둔다.
 */
async function requestNewAccessToken(): Promise<string | null> {
  const refreshToken = await tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  try {
    const { accessToken, refreshToken: newRefreshToken } = await apiRequest<RefreshResponse>(REFRESH_PATH, {
      method: 'POST',
      body: { refreshToken } satisfies RefreshRequest,
    });
    if (newRefreshToken) {
      await tokenStorage.setTokens({ accessToken, refreshToken: newRefreshToken });
    } else {
      await tokenStorage.setAccessToken(accessToken);
    }
    return accessToken;
  } catch (error) {
    console.warn('[apiRequest] refresh failed', error);
    return null;
  }
}

function refreshAccessTokenOnce(): Promise<string | null> {
  if (!refreshing) {
    refreshing = requestNewAccessToken().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

/**
 * 로그인 상태 정리: 토큰 삭제 + 로그인·가입 저장소 초기화 + React Query 캐시 비우기
 * (다른 계정으로 다시 로그인할 때 이전 계정 데이터가 보이지 않게)
 */
export async function clearSession() {
  await tokenStorage.clear();
  useAuthStore.getState().reset();
  useSignupStore.getState().reset();
  queryClient.clear();
}

/** 화면 기록을 모두 지우고 앱 진입점(/)으로. 진입점이 로그인 상태에 따라 분기한다 */
export function goToEntry() {
  resetTo('/');
}

/** 재발급 실패: 로그인이 풀린 상태로 정리하고 진입점(→ 로그인 화면)으로 */
async function expireSession() {
  await clearSession();
  goToEntry();
}

/** 화면 기록을 모두 지우고 href 로 이동 (뒤로 가기로 이전 화면에 돌아가지 않게) */
function resetTo(href: '/' | '/signup/terms') {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}

/** 내 동의 상태 (auth.api.ts 가 이 파일을 import 하므로 순환을 피하려고 apiRequest 로 직접 부른다) */
const getMyConsentsDirect = () => apiRequest<MyConsents>(`${CONSENTS_PATH}/me`);

/**
 * 필수 동의를 모두 마쳤는지 (GET /consents/me 의 requiredCompleted).
 * 로그인 직후·앱 시작·사용 중 403 처리가 모두 이 기준을 쓴다.
 */
export async function hasRequiredConsents(): Promise<boolean> {
  const { requiredCompleted } = await getMyConsentsDirect();
  return requiredCompleted;
}

/** 진행 중인 동의 확인 (여러 요청이 동시에 403 이어도 /consents/me 는 한 번만 부른다) */
let consentChecking: Promise<MyConsents | null> | null = null;

/** 내 동의 상태. 확인에 실패하면 null */
function checkConsentsOnce(): Promise<MyConsents | null> {
  if (!consentChecking) {
    consentChecking = getMyConsentsDirect()
      .catch((error: unknown) => {
        console.warn('[apiRequest] consent check failed', error);
        return null;
      })
      .finally(() => {
        consentChecking = null;
      });
  }
  return consentChecking;
}

/**
 * 403 CONSENT_REQUIRED
 * - 필수 동의가 없으면 약관 화면으로 (이미 약관 화면으로 보냈으면 다시 이동하지 않는다)
 * - 기능별 선택 동의면 서버 문구("CONSENT_REQUIRED {항목 이름}, ... 동의가 필요합니다.")에 이름이 나온 미동의 항목으로 동의 팝업을 띄운다
 */
async function handleConsentRequired(detail: string) {
  const consents = await checkConsentsOnce();
  if (!consents) return;

  if (!consents.requiredCompleted) {
    const auth = useAuthStore.getState();
    if (auth.needsConsent) return;
    auth.setNeedsConsent(true);
    resetTo('/signup/terms');
    return;
  }

  const missing = consents.items.filter((item) => !item.isRequired && !item.agreed && detail.includes(item.title));
  if (missing.length > 0) useConsentPromptStore.getState().open(missing);
}

export async function apiRequest<T>(path: string, { method = 'GET', query, body }: RequestOptions = {}): Promise<T> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) params.append(key, String(value));
  }
  const queryString = params.toString();
  const url = `${API_BASE_URL}${path}${queryString ? `?${queryString}` : ''}`;

  const accessToken = await tokenStorage.getAccessToken();
  let response = await send(url, method, body, accessToken);

  // 토큰을 보냈는데 401(만료·로그아웃된 토큰): 재발급 1번 → 원래 요청 1번 재시도
  // - 토큰 없이 보낸 요청(코드 교환 등)과 /auth/refresh 자체는 그대로 실패 처리한다.
  if (response.status === 401 && accessToken && path !== REFRESH_PATH) {
    const newAccessToken = await refreshAccessTokenOnce();
    if (newAccessToken) {
      response = await send(url, method, body, newAccessToken);
    } else {
      await expireSession();
    }
  }

  const json: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = toErrorDetail(json, response.statusText);
    // 필수 동의가 없으면 약관 화면, 기능별 선택 동의가 없으면 동의 팝업
    if (response.status === 403 && detail.startsWith(CONSENT_REQUIRED_PREFIX) && !path.startsWith(CONSENTS_PATH)) {
      await handleConsentRequired(detail);
    }
    throw new ApiError(response.status, detail);
  }

  return (json as ApiResponse<T>).data as T;
}
