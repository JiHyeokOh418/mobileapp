import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";

interface ReactQueryProviderProps {
    children: ReactNode
}

/**
 * 앱 전체에서 하나만 쓰는 QueryClient.
 * 로그아웃·세션 만료 때 화면 밖(src/apis/client.ts)에서도 캐시를 비울 수 있게 모듈에 둔다.
 */
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 5, // 캐싱 5분
            refetchOnWindowFocus: false // 윈도우 포커스시 refetching false
        }
    }
});

export default function ReactQueryProvider({children}: ReactQueryProviderProps) {
    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
}
