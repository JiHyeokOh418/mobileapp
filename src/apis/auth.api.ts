/**
 * 인증 API (모바일 소셜 로그인).
 * - 로그인 시작은 API 호출이 아니라 브라우저로 연다 → src/hooks/useSocialLogin.ts
 * - 인증이 필요한 요청의 Authorization 헤더와 401 재발급은 src/apis/client.ts 의 apiRequest 가 처리한다.
 */
import { apiRequest } from '@/apis/client';

export interface MobileTokenRequest {
  /** 소셜 로그인 후 딥링크(<redirect_uri>?code=...)로 받은 1회용 코드 (1분 안에 한 번만 교환 가능) */
  code: string;
}

export interface MobileTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  /**
   * refresh 토큰 회전 대응.
   * 회전이 켜진 서버는 새 값을, 꺼진 서버는 같은 값을, 예전 서버는 주지 않는다.
   */
  refreshToken?: string | null;
}

/** 동의 항목 종류 (백엔드 enums/consent_enum.py 의 ConsentType) */
export type ConsentType =
  | 'terms_of_service'
  | 'privacy_collection'
  | 'health_info'
  | 'medical_staff_sharing'
  | 'ai_analysis'
  | 'age_14_over'
  | 'location'
  | 'nearby_hospital_sharing'
  | 'overseas_transfer'
  /** 의사 승인 신청에서만 받는다 (환자 동의 목록에는 없다) */
  | 'doctor_license';

export interface ConsentStatus {
  consentType: ConsentType;
  title: string;
  isSensitive: boolean;
  isRequired: boolean;
  /** 현재 동의서 버전 */
  version: string;
  agreed: boolean;
  /** 마지막으로 동의한 버전 (동의서가 바뀌면 version 과 달라지고 agreed=false) */
  agreedVersion?: string | null;
  updatedAt?: string | null;
}

export interface MyConsents {
  /** false 면 동의 화면을 띄운다 (필수 동의 전에는 회원 기능 API 가 403 CONSENT_REQUIRED) */
  requiredCompleted: boolean;
  items: ConsentStatus[];
}

export interface ConsentItemRequest {
  consentType: ConsentType;
  agreed: boolean;
}

export interface UpdateConsentsRequest {
  /** 보낸 항목만 바뀐다. 같은 항목을 두 번 보내면 400 */
  items: ConsentItemRequest[];
}

/** 딥링크로 받은 1회용 코드 → 토큰 */
export const exchangeMobileToken = (code: string) =>
  apiRequest<MobileTokenResponse>('/auth/mobile/token', { method: 'POST', body: { code } satisfies MobileTokenRequest });

/** refreshToken → 새 accessToken (client.ts 가 401 처리에서도 같은 경로를 쓴다) */
export const refreshAccessToken = (refreshToken: string) =>
  apiRequest<RefreshResponse>('/auth/refresh', { method: 'POST', body: { refreshToken } satisfies RefreshRequest });

/** 로그아웃: 서버에서 accessToken 블랙리스트 + refreshToken 삭제 (로컬 토큰 삭제는 호출한 쪽에서) */
export const logout = () => apiRequest<null>('/auth/logout', { method: 'POST' });

/** 내 동의 상태 */
export const getMyConsents = () => apiRequest<MyConsents>('/consents/me');

/**
 * 동의 / 거부 / 철회 → 저장 뒤의 내 동의 상태
 * - 400: 필수 항목 거부, 같은 항목 중복, 국외 이전 없이 AI 분석 동의 (detail 을 화면에 보여 줄 수 있다)
 */
export const updateMyConsents = (items: ConsentItemRequest[]) =>
  apiRequest<MyConsents>('/consents/me', { method: 'POST', body: { items } satisfies UpdateConsentsRequest });
