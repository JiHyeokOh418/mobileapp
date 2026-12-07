/**
 * 내 정보 API (.claude/rule/backend_api.md [users] GET /users/me).
 * 서버는 그날 첫 GET /users/me 호출 때 '일일 접속' 일일목표를 완료 처리한다.
 */
import { apiRequest } from '@/apis/client';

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

export const userApi: UserApi = {
  getMe: () => apiRequest<MyUser>('/users/me'),
};
