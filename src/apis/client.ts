/**
 * 백엔드 공통 fetch 래퍼.
 * - 응답 래퍼 { success, message, data } 를 풀어서 data 만 돌려준다. (.claude/rule/backend_api.md 공통 사항)
 * - 실패하면 ApiError(status, detail) 를 던진다.
 */

/** 에뮬레이터에서는 10.0.2.2 가 PC 의 localhost. 실기기는 .env 의 EXPO_PUBLIC_API_URL 로 PC IP 지정 */
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:10000';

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

export async function apiRequest<T>(path: string, { method = 'GET', query, body }: RequestOptions = {}): Promise<T> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) params.append(key, String(value));
  }
  const queryString = params.toString();
  const url = `${API_BASE_URL}${path}${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    // TODO(auth): 백엔드는 access_token 쿠키로 인증한다. 앱 로그인 방식(딥링크 + Authorization 헤더 등)이
    //  정해지면 여기서 토큰을 붙이고, 401 이면 POST /auth/refresh 후 재시도하도록 처리
    credentials: 'include',
  });

  const json: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(response.status, toErrorDetail(json, response.statusText));
  }

  return (json as ApiResponse<T>).data as T;
}
