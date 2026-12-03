/**
 * 내 정보 mock — user.api.ts 의 UserApi 와 같은 모양(UserResponseDTO)으로 응답한다.
 * 보유 포인트는 포인트 mock(mocks/points.ts)과 같은 값을 쓴다 (상점 구매 차감이 함께 반영되도록).
 */
import type { MyUser, UserApi } from '@/apis/user.api';
import { getMockPointBalance } from '@/mocks/points';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const user: Omit<MyUser, 'pointBalance'> = {
  id: 1,
  email: 'mock@example.com',
  nickname: '숨표',
  role: 'patient',
  socialProvider: 'kakao',
  name: null,
  gender: null,
  birthDate: null,
  doctorId: null,
  createdAt: '2026-11-10T09:00:00+09:00',
};

export const mockUserApi: UserApi = {
  getMe: async () => {
    await delay(200);
    return { ...user, pointBalance: getMockPointBalance() };
  },
};
