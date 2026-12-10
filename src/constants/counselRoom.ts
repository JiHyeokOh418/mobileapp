import type { ChatSessionType } from '@/apis/chat.api';
import type { EmojiName } from '@/components/common/Emoji';

/** AI 상담 방 장면의 시간대 (상담 세션 시간대를 따른다) */
export type CounselRoomTime = 'morning' | 'lunch' | 'evening' | 'night';

export interface CounselRoom {
  /** 시간대 칩 이름 ("아침" → "아침 상담") */
  label: string;
  /** 상담에 들어갈 수 있을 때 말풍선 첫 줄 */
  greeting: string;
  /** 말풍선 둘째 줄 끝 이모지 */
  emoji: EmojiName;
  /** 말풍선 칸 (반투명 색) */
  bubble: string;
  /** 벽 → 바닥 그라데이션 색 목록. 끝은 화면 배경(크림)과 같은 색이라 경계 없이 이어진다 */
  room: string;
  /** 창밖 하늘 그라데이션 색 목록 */
  sky: string;
  /** 커튼 주름 두 색 */
  curtain: readonly [string, string];
  /** 스탠드 불빛 세기 (0~1) */
  lamp: number;
  /** 창으로 들어와 바닥에 비치는 빛 ('r, g, b', 투명도) */
  windowLight: readonly [string, number];
  /** 창밖 언덕 색 ('r, g, b') */
  hill: string;
}

/**
 * 시간대별 AI 상담 방 (시안: 디자인 캔버스 "AI 상담 (실내)").
 * 방·창밖은 그림이라 토큰 대신 여기 모아 둔다
 */
export const COUNSEL_ROOMS: Record<CounselRoomTime, CounselRoom> = {
  morning: {
    label: '아침',
    greeting: '좋은 아침이에요!',
    emoji: 'sunrise',
    bubble: 'rgba(255, 248, 240, 0.74)',
    room: '#F7ECE0 0%, #F9F0E4 62%, #E9D3B5 66%, #F0DEC6 80%, #FFF9EE 100%',
    sky: '#BCD8F0 0%, #F3D9CC 62%, #FBE6CF 100%',
    curtain: ['#F4DCD3', '#ECCBBF'],
    lamp: 0.15,
    windowLight: ['255, 246, 226', 0.6],
    hill: '185, 216, 166',
  },
  lunch: {
    label: '점심',
    greeting: '점심은 맛있게 드셨나요?',
    emoji: 'cup_with_straw',
    bubble: 'rgba(255, 255, 255, 0.72)',
    room: '#F8F1E6 0%, #FBF5EB 62%, #EAD5B8 66%, #F1E0C8 80%, #FFF9EE 100%',
    sky: '#86BFEC 0%, #B9DCF4 62%, #DDEFF7 100%',
    curtain: ['#F4DCD3', '#ECCBBF'],
    lamp: 0.08,
    windowLight: ['255, 252, 238', 0.7],
    hill: '166, 210, 138',
  },
  evening: {
    label: '저녁',
    greeting: '오늘 하루도 수고 많았어요',
    emoji: 'sparkles',
    bubble: 'rgba(255, 240, 228, 0.74)',
    room: '#F1DFCD 0%, #F5E6D5 62%, #E3C7A6 66%, #EDD7BC 80%, #FFF9EE 100%',
    sky: '#8F88C8 0%, #E2A7AE 55%, #F6C496 100%',
    curtain: ['#EFC9BC', '#E3B5A6'],
    lamp: 0.5,
    windowLight: ['255, 214, 170', 0.45],
    hill: '154, 143, 184',
  },
  night: {
    label: '밤',
    greeting: '자기 전에 잠깐 이야기할까요?',
    emoji: 'crescent_moon',
    bubble: 'rgba(250, 244, 236, 0.78)',
    room: '#E3D5C8 0%, #EADDCF 62%, #DCC3A5 66%, #E9D5BC 80%, #FFF9EE 100%',
    sky: '#283063 0%, #3E4785 60%, #5E62A0 100%',
    curtain: ['#D8BFB8', '#CBB0A9'],
    lamp: 0.75,
    windowLight: ['200, 210, 255', 0.28],
    hill: '46, 58, 99',
  },
};

/**
 * 방 시간대: 상담 세션 시간대를 따르고, 척도 검사는 저녁,
 * 그 밖(문진·예전 상담·상담 없음)은 지금 시각으로 정한다
 */
export function getCounselRoomTime(sessionType: ChatSessionType | null | undefined, now: Date = new Date()): CounselRoomTime {
  if (sessionType === 'morning' || sessionType === 'lunch' || sessionType === 'evening' || sessionType === 'night') {
    return sessionType;
  }
  if (sessionType === 'assessment') return 'evening';
  const hour = now.getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 16) return 'lunch';
  if (hour >= 16 && hour < 20) return 'evening';
  return 'night';
}
