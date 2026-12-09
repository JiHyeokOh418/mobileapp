import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useEffect } from 'react';
import { AppState } from 'react-native';

import { isConsentRequiredError } from '@/lib/consents';

interface ReactQueryProviderProps {
  children: ReactNode;
}

/**
 * 앱 전체에서 하나만 쓰는 QueryClient.
 * 로그아웃·세션 만료 때 화면 밖(src/apis/client.ts)에서도 캐시를 비울 수 있게 모듈에 둔다.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 캐싱 5분
      refetchOnWindowFocus: false, // 윈도우 포커스시 refetching false
      // 동의가 없는 403 은 다시 보내도 실패하고, 실패할 때마다 동의 팝업이 다시 뜬다 → 재시도하지 않는다 (그 밖은 기본 3번)
      retry: (failureCount, error) => !isConsentRequiredError(error) && failureCount < 3,
    }
  }
});

/**
 * 앱이 다시 활성화되면(백그라운드에서 돌아옴) 실패해 있던 쿼리를 다시 불러온다.
 * 네트워크가 끊겼다 돌아온 뒤 오류 화면에 머무르지 않게 하기 위함 (refetchOnWindowFocus 는 꺼 둠).
 * ponytail: 앱을 켠 채로 네트워크만 돌아오는 경우는 감지하지 못한다. 필요하면 expo-network + onlineManager 로 바꾼다
 */
function useRefetchFailedOnActive() {
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      void queryClient.refetchQueries({ type: 'active', predicate: (q) => q.state.status === 'error' });
    });
    return () => sub.remove();
  }, []);
}

export default function ReactQueryProvider({children}: ReactQueryProviderProps) {
  useRefetchFailedOnActive();
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
