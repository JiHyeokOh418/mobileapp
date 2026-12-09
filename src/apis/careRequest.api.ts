/**
 * 진료 요청·예약 채팅·담당 의사 등록 API (S6~S11).
 * - /me 는 진행 중(requested·contacting·connected)인 요청만 돌려준다. 예약됨·만료·취소·crisis 는 null.
 * - /me/latest 는 상태와 상관없이 가장 최근 요청 1건 (끝난 요청의 결과 표시용)
 * - 환자 응답에는 위험도 정보가 없다. 새 요청은 crisis가 되지 않고 crisisGuide로 안내한다 (12-09 결정).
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
  /** true면 대기 화면에 상담전화 안내를 띄운다 (12-09 결정 D5) */
  crisisGuide: boolean;
}

export type AppointmentStatus = 'booked' | 'completed' | 'cancelled' | 'no_show' | 'waiting' | 'in_progress';
export type ContactMethod = 'phone' | 'chat';

/** GET /care-requests/me/latest: 최근 요청 + 잡힌 예약 요약 */
export interface LatestCareRequest extends CareRequest {
  appointment: {
    appointmentId: number;
    scheduledAt: string;
    endAt: string | null;
    contactMethod: ContactMethod;
    status: AppointmentStatus;
    /** 예약이 만들어진 시각 (채팅의 예약 확정 카드 위치) */
    createdAt: string;
  } | null;
}

/** GET /care-requests/appointments/{id}: 환자용 예약 상세 */
export interface CareAppointmentDetail {
  appointmentId: number;
  requestId: number | null;
  status: AppointmentStatus;
  kind: 'treatment' | 'psych_test';
  contactMethod: ContactMethod;
  scheduledAt: string;
  endAt: string | null;
  completedAt: string | null;
  hospital: {
    hospitalId: number;
    name: string;
    address: string;
    phone: string | null;
    latitude: number | null;
    longitude: number | null;
  };
  doctor: { doctorId: number; name: string };
  /** 진료 후 선택 (S10). 아직 안 골랐으면 null */
  followupChoice: 'register' | 'once' | null;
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
  /** 보낸 사람 이름 (의사 말풍선 위에 표시). 없으면 null */
  senderName: string | null;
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
  latest: () => apiRequest<LatestCareRequest | null>('/care-requests/me/latest'),
  appointment: (id: number) => apiRequest<CareAppointmentDetail>(`/care-requests/appointments/${id}`),
  /** 진료가 끝났는데 진료 후 선택(S10)을 안 한 예약 (없으면 null) */
  pendingFollowup: () => apiRequest<CareAppointmentDetail | null>('/care-requests/appointments/pending-followup'),
  cancel: (id: number) => apiRequest<CareRequest>(`/care-requests/${id}/cancel`, { method: 'POST' }),
  /** 받으면 상대가 보낸 안 읽은 메시지가 읽음 처리된다 */
  messages: (id: number) => apiRequest<CareMessage[]>(`/care-requests/${id}/messages`),
  send: (id: number, content: string) =>
    apiRequest<CareMessage>(`/care-requests/${id}/messages`, { method: 'POST', body: { content } }),
  /** 진료 후 선택 (S10): register = 담당 등록, once = 이번만. 이미 골랐으면 409 */
  register: (appointmentId: number, choice: 'register' | 'once') =>
    apiRequest<{ relationId: number; doctorId: number; doctorName: string; startedAt: string } | null>(
      `/care-requests/appointments/${appointmentId}/register`,
      { method: 'POST', body: { choice } },
    ),
};
