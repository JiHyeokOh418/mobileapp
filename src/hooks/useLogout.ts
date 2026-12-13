import { useMutation } from '@tanstack/react-query';
import { useRef } from 'react';
import { Alert } from 'react-native';

import { logout } from '@/apis/auth.api';
import { clearSession, goToEntry } from '@/apis/client';
import { unregisterPushToken } from '@/lib/pushNotifications';
import useAuthStore from '@/stores/useAuthStore';

/** 로그아웃 확인 팝업 문구 */
const LOGOUT_CONFIRM = {
  title: '로그아웃',
  message: '로그아웃할까요?',
  cancel: '취소',
  confirm: '로그아웃',
} as const;

/**
 * 로그아웃 실행: 푸시 토큰 삭제 → 서버 로그아웃(POST /auth/logout) → 앱 세션 정리 → 진입점(→ 로그인 화면)
 * - 서버 호출이 실패해도(네트워크 오류, 500, 만료된 토큰) 앱은 반드시 로그아웃된 상태가 된다.
 *   실패는 console.warn 만 남기고 사용자에게 에러 팝업을 띄우지 않는다.
 * - logout 요청이 401 이고 재발급까지 실패하면 client.ts 가 이미 세션을 정리하고 진입점으로 보냈다(isLoggedIn=false).
 *   이때 다시 진입점으로 보내면 화면 이동이 한 번 더 일어나므로 건너뛴다.
 */
async function runLogout() {
  const wasLoggedIn = useAuthStore.getState().isLoggedIn;
  await unregisterPushToken();

  try {
    await logout();
  } catch (error) {
    console.warn('[useLogout] server logout failed', error);
  } finally {
    const alreadyExpired = wasLoggedIn && !useAuthStore.getState().isLoggedIn;
    if (!alreadyExpired) {
      await clearSession();
      goToEntry();
    }
  }
}

/**
 * 로그아웃 (마이페이지 메인·내 정보 공용).
 * requestLogout() 은 확인 팝업을 띄우고, 확인하면 로그아웃을 실행한다.
 * 실행 중에는 다시 눌러도 한 번만 실행한다.
 */
export function useLogout() {
  const mutation = useMutation({ mutationFn: runLogout });
  // isPending 은 렌더 뒤에 바뀌므로, 같은 순간에 여러 번 눌린 경우까지 막으려고 ref 로도 확인한다
  const isRunningRef = useRef(false);

  const startLogout = () => {
    if (isRunningRef.current) return;
    isRunningRef.current = true;
    mutation.mutate(undefined, {
      onSettled: () => {
        isRunningRef.current = false;
      },
    });
  };

  const requestLogout = () => {
    if (isRunningRef.current) return;

    Alert.alert(LOGOUT_CONFIRM.title, LOGOUT_CONFIRM.message, [
      { text: LOGOUT_CONFIRM.cancel, style: 'cancel' },
      { text: LOGOUT_CONFIRM.confirm, style: 'destructive', onPress: startLogout },
    ]);
  };

  return { requestLogout, isPending: mutation.isPending };
}
