import { Platform } from "react-native"
import { apiRequest, ApiError as AppApiError } from "@/apis/client"
import { ApiResponseDTO } from "@/types/common.type"

// 서버 주소: .env의 EXPO_PUBLIC_BACKEND_URL (env_memo.txt 참고)
// 없으면 안드로이드 에뮬레이터는 PC를 10.0.2.2로 접근해야 한다. 실제 기기는 PC의 IP를 .env에 적는다.
const DEFAULT_BACKEND_URL = Platform.OS === "android" ? "http://10.0.2.2:10000" : "http://localhost:10000"
export const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL ?? DEFAULT_BACKEND_URL

// 상태 코드를 함께 전달하는 에러 (화면에서 401, 403, 409를 구분한다)
export class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message)
        this.name = "ApiError"
    }
}

const send = (path: string, init?: RequestInit) =>
    fetch(`${BACKEND_URL}${path}`, {
        ...init,
        headers: { "Content-Type": "application/json", ...init?.headers },
        credentials: "include" // 쿠키(access_token, refresh_token)를 주고 받는다
    })

// 동시에 여러 요청이 401을 받아도 재발급은 한 번만 요청한다
let refreshing: Promise<boolean> | null = null

const refreshAccessToken = () => {
    refreshing ??= send("/auth/refresh", { method: "POST" })
        .then((response) => response.ok)
        .catch(() => false)
        .finally(() => { refreshing = null })
    return refreshing
}

// 앱(iOS·Android)은 쿠키를 쓸 수 없어서 로그인 토큰을 Authorization 헤더로 보낸다.
// 헤더 붙이기, 만료 시 재발급, 로그인 만료·동의 처리는 apis/client.ts의 apiRequest가 한다 (다른 기능과 같은 방식)
const apiFetchWithToken = async <T>(path: string, init?: RequestInit): Promise<T> => {
    const method = (init?.method ?? "GET") as "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
    const body = typeof init?.body === "string" ? JSON.parse(init.body) : undefined
    try {
        return await apiRequest<T>(path, { method, body })
    } catch (e) {
        if (e instanceof AppApiError) {
            throw new ApiError(e.status, e.status === 422 ? "입력한 값을 확인해주세요." : e.detail)
        }
        // 서버가 꺼져 있거나 주소가 틀리면 fetch가 TypeError를 던진다
        throw new ApiError(0, "서버에 연결할 수 없습니다.")
    }
}

export const apiFetch = async <T>(path: string, init?: RequestInit): Promise<T> => {
    if (Platform.OS !== "web") return apiFetchWithToken<T>(path, init)

    // 웹은 쿠키(access_token, refresh_token)로 로그인한다
    let response: Response
    try {
        response = await send(path, init)

        // accessToken이 만료되었으면 재발급 후 한 번만 다시 요청
        if (response.status === 401 && await refreshAccessToken()) {
            response = await send(path, init)
        }
    } catch {
        // 서버가 꺼져 있거나 주소가 틀리면 fetch가 TypeError를 던진다
        throw new ApiError(0, "서버에 연결할 수 없습니다.")
    }

    const body = await response.json().catch(() => null)

    if (!response.ok) {
        // FastAPI 에러: detail이 문자열이거나, 422면 배열
        const detail = body?.detail
        const message = typeof detail === "string"
            ? detail
            : Array.isArray(detail) ? "입력한 값을 확인해주세요." : "요청에 실패했습니다."
        throw new ApiError(response.status, message)
    }

    return (body as ApiResponseDTO<T>).data as T
}
