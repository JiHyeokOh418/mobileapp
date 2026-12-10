import type { EmojiName } from '@/components/common/Emoji';
import type { WeatherId } from '@/constants/mypage';

/** 홈 위쪽 장면: 오늘 마음 날씨 (오늘 기록이 없으면 none = 새벽 하늘) */
export type HomeSceneId = WeatherId | 'none';

export interface HomeScene {
  /** 하늘 그라데이션 색 목록 (위 → 아래). 끝은 화면 배경(크림)과 같은 색이라 경계 없이 이어진다 */
  sky: string;
  /** 언덕 색 (위 / 가운데 / 아래). 아래로 갈수록 투명해져 크림에 녹아든다 */
  hill: readonly [string, string, string];
  /** 말풍선 칸 (반투명 색, 테두리 없음) */
  bubble: string;
  /** 말풍선 두 줄 */
  lines: readonly [string, string];
  /** 둘째 줄 끝 이모지 */
  emoji: EmojiName;
}

/**
 * 날씨별 홈 장면 (시안: 디자인 캔버스 "C 마음 날씨별 홈" · 테두리 없는 버전).
 * 하늘·언덕은 그림이라 토큰 대신 여기 모아 둔다. 글자·배지 색은 tokens.js 의 home-* 를 쓴다
 */
export const HOME_SCENES: Record<HomeSceneId, HomeScene> = {
  none: {
    sky: '#C9BEE6 0%, #E6C8DA 30%, #F6DDD0 52%, #F5EEDC 70%, #FFF9EE 90%',
    hill: ['#B9DDB0', '#D2E8C2', '#ECF2DE'],
    bubble: 'rgba(255, 244, 248, 0.7)',
    lines: ['오늘 마음은 어떤 날씨인가요?', '마음이에게 천천히 들려주세요'],
    emoji: 'bubbles',
  },
  rain: {
    sky: '#9AA6C6 0%, #B3BCD3 30%, #CDD3E0 52%, #E6E9E6 70%, #FFF9EE 90%',
    hill: ['#A3B99E', '#BFCDB6', '#DEE5D5'],
    bubble: 'rgba(232, 236, 247, 0.68)',
    lines: ['비 오는 날엔 쉬어 가도 괜찮아요.', '마음이가 곁에 있을게요'],
    emoji: 'seedling',
  },
  cloudy: {
    sky: '#A9B6CB 0%, #C4CEDB 30%, #DDE3E8 52%, #EEF1EB 70%, #FFF9EE 90%',
    hill: ['#B1C99E', '#CBDDBB', '#E6EED9'],
    bubble: 'rgba(244, 246, 250, 0.7)',
    lines: ['요즘 기분은 어떠신가요?', '뭐든지 편하게 말해주셔도 돼요'],
    emoji: 'slightly_smiling_face',
  },
  partly: {
    sky: '#7FA6CE 0%, #A3C1DE 30%, #CCDDEA 52%, #EAF0E8 70%, #FFF9EE 90%',
    hill: ['#A6CF8C', '#C0DDA6', '#DFEDD0'],
    bubble: 'rgba(240, 246, 252, 0.7)',
    lines: ['오늘 하루는 어떠셨나요?', '천천히 얘기해주셔도 괜찮아요'],
    emoji: 'star',
  },
  clear: {
    sky: '#7FB6EA 0%, #A6CFF2 30%, #D3EAF6 52%, #EEF5EA 70%, #FFF9EE 90%',
    hill: ['#A9D68A', '#C3E2A4', '#E2F0CF'],
    bubble: 'rgba(255, 255, 255, 0.68)',
    lines: ['오늘 마음이 편해졌던 순간이', '있었나요? 같이 이야기 나눠요'],
    emoji: 'smiling_face_with_smiling_eyes',
  },
  sunny: {
    sky: '#6FB0EE 0%, #9FD0F5 28%, #D6EDF5 48%, #FFF1CF 66%, #FFF9EE 88%',
    hill: ['#9ED67A', '#BDE59A', '#E0F2C6'],
    bubble: 'rgba(255, 250, 232, 0.7)',
    lines: ['화창한 오늘!', '어떤 일이 있었는지 들려주세요'],
    emoji: 'musical_notes',
  },
};

/**
 * 마음 기록 상세 말풍선 (그날 날씨). 비 와요·흐려요는 회의에서 정한 문구
 * ("오늘 내린 비도 마음이 꽃에 스며들어요"), 나머지는 시안 문구
 */
export const RECORD_SCENE_LINES: Record<WeatherId, { lines: readonly [string, string]; emoji: EmojiName }> = {
  rain: { lines: ['오늘 내린 비도', '마음이 꽃에 스며들어요'], emoji: 'seedling' },
  cloudy: { lines: ['오늘 내린 비도', '마음이 꽃에 스며들어요'], emoji: 'seedling' },
  partly: { lines: ['구름 사이로', '햇살이 조금씩 비췄어요'], emoji: 'star' },
  clear: { lines: ['마음이 맑았던 하루를', '남겨 주셔서 고마워요'], emoji: 'smiling_face_with_smiling_eyes' },
  sunny: { lines: ['반짝반짝 빛났던', '오늘을 기억할게요'], emoji: 'musical_notes' },
};
