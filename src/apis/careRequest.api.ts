/**
 * 진료 요청·예약 채팅·담당 의사 등록 API (S6~S11). 새 화면용이라 mock 없이 실제 API만 쓴다.
 * - /me 는 진행 중(requested·contacting·connected)인 요청만 돌려준다. 예약됨·만료·취소·crisis 는 null.
 * - 환자 응답에는 위험도 정보가 없다. status=crisis 는 화면에 따로 보여 주지 않는다 (명세 미정, 판단-07).
 */
import { apiRequest } from '@/apis/client';

export type CareRequestType = 'consult' | 'treatment';
export type CareRequestStatus = 'requested' | 'contacting' | 'connected' | 'booked' | 'cancelled' | 'expired' | 'crisis';

export interface CareRequest {
  requestId: number;
  requestType: CareRequestType;
  requestMode: 'nearby' | 'direct';
  status: CareRequestStatus;
  preferredTime: string | null;
  memo: string | null;
  createdAt: string;
  contactCount: number;
  /** 병원 응답 마감 (연락이 없으면 null) */
  expiresAt: string | null;
  /** connected·booked 일 때만 */
  hospital: { hospitalId: number; name: string; phone: string | null; address: string | null } | null;
}

export interface NearbyRequestInput {
  requestType: CareRequestType;
  sido: string;
  sigungu: string;
  latitude: number;
  longitude: number;
  address?: string;
  preferredTime?: string;
  memo?: string;
}

export interface DirectRequestInput {
  requestType: CareRequestType;
  preferredTime?: string;
  memo?: string;
}

export interface CareMessage {
  messageId: number;
  senderId: number;
  senderRole: 'patient' | 'doctor';
  content: string;
  createdAt: string;
  readAt: string | null;
}

export const CARE_MEMO_MAX = 255;
export const CARE_MESSAGE_MAX = 1000;

export const REQUEST_TYPE_LABEL: Record<CareRequestType, string> = { consult: '상담', treatment: '진료' };

export const careRequestApi = {
  create: (input: NearbyRequestInput) => apiRequest<CareRequest>('/care-requests', { method: 'POST', body: input }),
  /** 담당 의사에게 바로 요청 (S11) */
  direct: (input: DirectRequestInput) => apiRequest<CareRequest>('/care-requests/direct', { method: 'POST', body: input }),
  me: () => apiRequest<CareRequest | null>('/care-requests/me'),
  cancel: (id: number) => apiRequest<CareRequest>(`/care-requests/${id}/cancel`, { method: 'POST' }),
  /** 받으면 상대가 보낸 안 읽은 메시지가 읽음 처리된다 */
  messages: (id: number) => apiRequest<CareMessage[]>(`/care-requests/${id}/messages`),
  send: (id: number, content: string) =>
    apiRequest<CareMessage>(`/care-requests/${id}/messages`, { method: 'POST', body: { content } }),
  /** 진료 후 선택 (S10): register = 담당 등록, once = 이번만 */
  register: (appointmentId: number, choice: 'register' | 'once') =>
    apiRequest<{ relationId: number; doctorId: number; doctorName: string; startedAt: string } | null>(
      `/care-requests/appointments/${appointmentId}/register`,
      { method: 'POST', body: { choice } },
    ),
};
