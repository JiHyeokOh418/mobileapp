/**
 * 로그인 토큰 저장소 (expo-secure-store: iOS Keychain / Android Keystore 로 암호화 저장).
 * - 토큰은 AsyncStorage 나 zustand persist 에 저장하지 않는다.
 * - 로그인 여부 같은 메모리 상태는 src/stores/useAuthStore.ts 가 담당한다.
 */
import * as SecureStore from 'expo-secure-store';

/** SecureStore 키 (영문·숫자·. - _ 만 쓸 수 있다) */
const ACCESS_TOKEN_KEY = 'auth.accessToken';
const REFRESH_TOKEN_KEY = 'auth.refreshToken';

export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

export const tokenStorage = {
  getAccessToken: () => SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
  getRefreshToken: () => SecureStore.getItemAsync(REFRESH_TOKEN_KEY),

  /** 로그인(코드 교환) 직후 두 토큰을 함께 저장 */
  setTokens: async ({ accessToken, refreshToken }: StoredTokens) => {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  },

  /** 재발급(POST /auth/refresh)은 accessToken 만 새로 준다 */
  setAccessToken: (accessToken: string) => SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),

  /** 로그아웃·재발급 실패 시 모두 삭제 */
  clear: async () => {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },
};
