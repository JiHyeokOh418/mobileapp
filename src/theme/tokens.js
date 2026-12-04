/**
 * 디자인 토큰 단일 소스.
 * - tailwind.config.js 가 require 해서 className 유틸리티(bg-*, text-*, font-*, rounded-* ...)를 만든다.
 * - src/theme/index.ts 가 re-export 해서 아이콘 color prop 등 JS 값이 필요한 곳에서 쓴다.
 * CommonJS 인 이유: tailwind.config.js 가 Node 에서 바로 require 하기 때문.
 */

const colors = {
  /** 모든 화면 공통 단색 배경 */
  app: '#F7F8FA',
  surface: '#FFFFFF',
  ink: '#1B1F2A',
  'ink-sub': '#5F6675',
  line: '#ECEEF3',
  divider: '#E5E8EE',

  primary: '#3B6EF5',
  'on-primary': '#FFFFFF',
  'accent-blue': '#2F5BD9',
  'accent-green': '#178A66',

  mint: '#97E9D0',
  'mint-check': '#1FA37C',
  done: '#34D3A0',
  'noti-dot': '#22C58B',
  'ongoing-dot': '#2FD3A2',

  selected: '#EBF1FE',
  today: '#F1F2F4',
  unchecked: '#B9C0CC',
  chevron: '#8A91A0',

  'tab-active': '#2F5BD9',
  'tab-inactive': '#6B7280',
  /** 활성 탭 알약, 아이콘 원 배경 */
  'soft-blue': '#EAF1FF',

  chip: 'rgba(255, 255, 255, 0.72)',
  placeholder: '#E9ECF2',
  bubble: '#FFFEF6',
  'bubble-line': '#F3E9C0',

  /* 마이룸 */
  /** 벽 그라데이션(#D6E3FF → #E9F0FF)의 단색 근사 */
  'room-wall': '#DFE9FF',
  'room-floor': '#F2E2D0',
  /** 마음이 발밑 그림자 (opacity 로 투명도 조절) */
  'mascot-shadow': '#8A5A2E',
  coin: '#FF9F1C',
  'coin-inner': '#FFC857',
  'level-bg': '#E9FBF4',
  'level-line': '#2FD3A2',
  'level-text': '#0F8F6B',
  'progress-track': '#E8EBEF',
  'progress-fill': '#2FD3A2',
  'sheet-handle': '#D9DDE4',
  'tile-off': '#F3F5F8',
  'tile-off-line': '#DFE3EA',
  'tile-off-icon': '#4B5260',
  'item-line': '#E1E5EC',
  /** 가방 아이템 계절 배지 */
  'season-spring': '#D9578A',
  'season-summer': '#1E8FB0',
  'season-winter': '#6C5CE7',
  'season-autumn': '#C2610A',

  /* 기록 */
  /** 일기 카드 보더 */
  'line-blue': '#DBE5FB',
  /** 캘린더 카드 보더 */
  'line-mint': '#CDF1E3',
  /** 캘린더 아이콘 원 배경 */
  'soft-mint': '#E9FBF4',
  /** 캘린더 아이콘 */
  'accent-mint': '#29A782',

  /* 인증·온보딩 */
  /** 로그인 화면 배경 */
  'auth-bg': '#F5F8FF',
  /** 보조 설명·입력 placeholder 처럼 ink-sub 보다 옅은 글자 */
  'ink-hint': '#A3AAB8',
  /** 페이지 점(비활성) */
  'dot-off': '#C9D6F2',
  'input-line': '#D3DAE6',
  /** 마음이 발밑 타원 */
  'mascot-floor': '#E3EBFD',
  kakao: '#FEE500',
  'kakao-ink': '#3A1D1D',
  naver: '#03C75A',
  google: '#4285F4',

  /* 마이페이지 */
  /** 보조 글자(날짜·라벨·설명) — ink-sub 보다 옅음 */
  'ink-muted': '#8A93A3',
  /** 비활성 글자(수정 불가 입력값, 글자 수, 회원 탈퇴) */
  'ink-faint': '#A3ABB8',
  'toggle-off': '#D5DBE5',
  /** '새싹 마음이' 새싹 아이콘 */
  sprout: '#7CC160',
  /** 마음 날씨 5단계 (달력 원·범례·막대). 비 와요는 primary 와 같은 계열 */
  'weather-sunny': '#2ED3A0',
  'weather-clear': '#98E6CF',
  'weather-partly': '#CDD3DE',
  'weather-cloudy': '#A9BDF8',
  'weather-rain': '#3B6EF5',
  /** 감정 태그 배지 (평온 = 민트, 보통 = 노랑) */
  'tag-calm': '#1E8F55',
  'tag-calm-bg': '#E3F6EC',
  'tag-normal': '#8A6116',
  'tag-normal-bg': '#FCF1DB',
  /** 캘린더 병원 가는 날 (테두리·아이콘 / 배경 / 날짜 글자) */
  hospital: '#E8803F',
  'hospital-bg': '#FCD9C0',
  'hospital-text': '#C2561E',
  /** 캘린더 기분 기록이 있는 날 칸 배경 */
  'cell-recorded': '#FFF7EC',
  /** 일요일 글자 */
  sunday: '#D04A3B',
  /** 쉬는 날 카드 달 아이콘 */
  moon: '#F7C744',

  /* 스플래시 */
  /** 배경 그라데이션 위 → 아래 */
  'splash-top': '#7EA2FE',
  'splash-bottom': '#3B6EF5',
  /** 진행 바 트랙 (채움은 progress-fill) */
  'splash-track': '#A8BFFB',

  /* AI 상담 채팅 */
  /** 헤더 카드·AI 말풍선·입력창 배경 (크림) */
  'chat-cream': '#FFF7E8',
  /** 내 말풍선·전송 버튼 */
  'chat-user': '#9BE8CB',
  'chat-input-line': '#85DFBD',
  /** 전송 버튼 화살표 */
  'chat-send-icon': '#0B3A2C',

  /* 포인트샵 */
  /** 포인트 부족·구매 실패 안내 글자 */
  danger: '#D04A3B',

  /* 알림 (화면-18 목록, 홈 팝오버) */
  /** 안 읽은 알림 줄 배경 */
  'noti-unread': '#F4F7FF',
  /** 종류별 아이콘 (아이콘 색 / 동그라미 배경) */
  'noti-growth': '#1FA37C',
  'noti-growth-bg': '#E3F7EF',
  'noti-care': '#3B6EF5',
  'noti-care-bg': '#E8EFFE',
  'noti-chat': '#7B5CE5',
  'noti-chat-bg': '#EFEAFD',
  'noti-collection': '#E8577E',
  'noti-collection-bg': '#FDE8EE',
  'noti-calendar': '#EE8A2B',
  'noti-calendar-bg': '#FFF0DE',
};

/** Noto Sans KR (src/app/_layout.tsx 에서 로드) */
const fontFamily = {
  regular: 'NotoSansKR_400Regular',
  medium: 'NotoSansKR_500Medium',
  bold: 'NotoSansKR_700Bold',
};

/** 공통 레이아웃 수치 (dp) */
const layout = {
  screenPaddingTop: 12,
  tabBarHeight: 56,

  /** 마이룸 (360×800 시안 기준, 화면 상단 = 0) */
  room: {
    /**
     * 보이는 바닥(가구 배치 구역) 높이. 기기와 상관없이 고정하고 닫힌 시트 바로 위에 붙인다.
     * 그 위의 남는 공간은 모두 벽. 가구 배치 영역(300×300, .claude/rule/Myroom.md TODO)과 같은 높이.
     */
    floorHeight: 300,
    mascotWidth: 110,
    mascotHeight: 145,
    mascotShadowWidth: 112,
    mascotShadowHeight: 24,
    sheetClosedHeight: 152,
    /** 열림 높이 기본값. 실제로는 시트 내용 높이를 onLayout 으로 측정해서 쓴다 */
    sheetOpenHeight: 375,
    sheetAnimationMs: 350,
  },

  /** 스플래시 (360×800 시안 기준) */
  splash: {
    /** 로고 상단 위치 = 화면 높이 × 비율 (시안 258 / 800) */
    logoTopRatio: 0.3225,
    /** 로딩이 빨리 끝나도 최소한 보여줄 시간 */
    minDurationMs: 2000,
    fadeOutMs: 300,
    /** 물결 이미지 1장 크기 (화면 2배 너비, 좌우 끝이 이어짐) */
    waveWidth: 720,
    waveHeight: 200,
  },

  /** AI 상담 채팅 (360×800 시안 기준) */
  chat: {
    /** 배경 이미지 원본 크기. 화면 하단 기준으로 cover 배치한다 */
    backgroundWidth: 360,
    backgroundHeight: 800,
    /** 의자 위 마음이 위치 (배경 이미지 좌표) */
    mascot: { left: 24, top: 540, width: 88, height: 100 },
    /** 현재 AI 말풍선 아래 ~ 입력창 위 영역 높이 (왼쪽엔 의자 위 마음이, 오른쪽 아래엔 내 말풍선) */
    mascotRowHeight: 172,
    /** "말 고르는 중…" 문구 교체 간격 */
    thinkingIntervalMs: 1800,
  },

  /** 도감 메인 책 캐러셀 (책 너비 = 화면 너비 - 왼쪽 여백 16 - 간격 - 다음 책이 보이는 폭) */
  collection: {
    bookGap: 12,
    /** 오른쪽에 살짝 보이는 다음 책 폭 */
    bookPeek: 32,
  },
};

module.exports = { colors, fontFamily, layout };
