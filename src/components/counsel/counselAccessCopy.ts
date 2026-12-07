/** 상담 접속 상태별 문구 (상담 탭 카드·채팅 화면 공통) */
import type { ChatSessionType } from '@/apis/chat.api';
import type { CounselAccess } from '@/hooks/useMainSession';
import { formatDayTime, formatMeridiemTime } from '@/lib/time';

export interface CounselCardCopy {
  /** 왼쪽 위 상태 칩 */
  chip: string;
  title: string;
  caption: string;
  /** 버튼 라벨 */
  action: string;
  /** 캐릭터 말풍선 (두 줄) */
  bubble: string;
}

export const COUNSEL_CARD_LOADING: CounselCardCopy = {
  chip: '오늘의 상담',
  title: '오늘의 상담',
  caption: '상담 정보를 불러오는 중…',
  action: '상담 시작하기',
  bubble: '잠시만\n기다려 주세요',
};

export const COUNSEL_CARD_ERROR: CounselCardCopy = {
  chip: '오늘의 상담',
  title: '오늘의 상담',
  caption: '상담 정보를 불러오지 못했어요',
  action: '다시 시도',
  bubble: '연결이\n잠시 끊겼어요',
};

/**
 * 예정된 상담의 캐릭터 말풍선 (session_type 별). 시각은 카드 caption 에 따로 나오므로 "언제 만나자"만 말한다.
 * - 목록에 없는 종류(counseling 등)는 기본 문구
 */
const NOT_YET_BUBBLE: Partial<Record<ChatSessionType, string>> = {
  morning: '아침에\n같이 이야기해요!',
  lunch: '점심 먹고\n같이 이야기해요!',
  evening: '저녁에\n같이 이야기해요!',
  night: '자기 전에\n같이 이야기해요!',
  assessment: '저녁에\n같이 이야기해요!',
  intake: '진료 전에\n먼저 이야기해요!',
};

export function getCounselCardCopy(access: CounselAccess): CounselCardCopy {
  switch (access.state) {
    case 'active':
      return {
        chip: '진행 중인 상담',
        title: '오늘의 상담',
        caption: access.session.startedAt ? `${formatDayTime(access.session.startedAt)} 시작` : '지금 진행 중이에요',
        action: '이어서 대화하기',
        bubble: '오늘 상담이\n진행중이에요!',
      };
    case 'open':
      return {
        chip: '참여 가능',
        title: '오늘의 상담',
        caption: access.session.expiresAt
          ? `${formatMeridiemTime(access.session.expiresAt)}까지 참여할 수 있어요`
          : '지금 참여할 수 있어요',
        action: '상담 시작하기',
        bubble: '오늘 상담이\n열렸어요!',
      };
    case 'notYet':
      return {
        chip: '예정된 상담',
        title: '다음 상담',
        caption: access.session.scheduledAt
          ? `${formatDayTime(access.session.scheduledAt)}부터 참여할 수 있어요`
          : '아직 참여할 수 있는 시간이 아니에요',
        action: '상담 시작하기',
        bubble: NOT_YET_BUBBLE[access.session.sessionType] ?? '조금만\n기다려 주세요',
      };
    case 'expired':
      return {
        chip: '상담 마감',
        title: '오늘의 상담',
        caption: '참여할 수 있는 시간이 지났어요',
        action: '상담 시작하기',
        bubble: '다음 상담에서\n만나요',
      };
    case 'none':
      return {
        chip: '상담 없음',
        title: '예정된 상담이 없어요',
        caption: '상담이 잡히면 여기에서 알려 드릴게요',
        action: '상담 시작하기',
        bubble: '다음 상담에서\n만나요',
      };
  }
}

/** 채팅 화면에 바로 들어왔는데 접속할 수 없을 때 마음이 말풍선 */
export function getCounselUnavailableText(access: CounselAccess): string {
  switch (access.state) {
    case 'notYet':
      return access.session.scheduledAt
        ? `아직 상담 시간이 아니에요.\n${formatDayTime(access.session.scheduledAt)}에 만나요!`
        : '아직 상담 시간이 아니에요.';
    case 'expired':
      return '오늘 상담 시간이 지났어요.\n다음 상담에서 만나요!';
    default:
      return '지금은 예정된 상담이 없어요.\n상담이 잡히면 다시 만나요!';
  }
}
