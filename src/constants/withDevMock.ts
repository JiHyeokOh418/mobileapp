import { ApiError } from "@/lib/api"

// 개발 중(__DEV__)에 서버에 연결할 수 없을 때만 예시 데이터를 대신 돌려준다.
// 운영 빌드나 서버가 응답한 에러(401, 409 등)에는 영향이 없다.
export const withDevMock = async <T>(real: () => Promise<T>, mock: () => T): Promise<T> => {
    try {
        return await real()
    } catch (e) {
        if (__DEV__ && e instanceof ApiError && e.status === 0) return mock()
        throw e
    }
}
