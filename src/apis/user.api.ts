/**
 * 내 정보 API (.claude/rule/backend_api.md [users] GET /users/me).
 * 서버는 그날 첫 GET /users/me 호출 때 '일일 접속' 일일목표를 완료 처리한다.
 * EXPO_PUBLIC_USE_MOCK_API 가 'false' 가 아니면 mock(src/mocks/user.ts)을 쓴다.
 */
import { apiRequest } from '@/apis/client';
import { mockUserApi } from '@/mocks/user';

/** UserResponseDTO (social_id 등 민감 정보는 서버가 제외) */
export interface MyUser {
  id: number;
  email: string;
  nickname: string | null;
  role: string;
  socialProvider: string;
  name: string | null;
  gender: string | null;
  /** YYYY-MM-DD */
  birthDate: string | null;
  doctorId: number | null;
  pointBalance: number;
  createdAt: string;
}

export interface UserApi {
  getMe: () => Promise<MyUser>;
}

const realUserApi: UserApi = {
  getMe: () => apiRequest<MyUser>('/users/me'),
};

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';

export const userApi: UserApi = USE_MOCK ? mockUserApi : realUserApi;
