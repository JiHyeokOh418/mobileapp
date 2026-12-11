/**
 * 디자인 토큰 단일 소스.
 * - tailwind.config.js 가 require 해서 className 유틸리티(bg-*, text-*, font-*, rounded-* ...)를 만든다.
 * - src/theme/index.ts 가 re-export 해서 아이콘 color prop 등 JS 값이 필요한 곳에서 쓴다.
 * CommonJS 인 이유: tailwind.config.js 가 Node 에서 바로 require 하기 때문.
 */

const colors = {
  /** 모든 화면 공통 단색 배경 */
  /** 모든 화면 공통 배경: 크림 (2026-12 홈 리디자인, 카드는 흰색 + 베이지 테두리) */
  app: '#FFF9EE',
  /** 흰 카드 안쪽의 연회색 칸 (목표 줄, 말풍선, 입력창 등). 화면 배경이 흰색이 되면서 따로 둔다 */
  fill: '#F7F2E7',
  surface: '#FFFFFF',
  ink: '#1F2A3D',
  'ink-sub': '#6F7A90',
  line: '#EDE6D6',
  divider: '#EFE9DC',

  /** 메인 색: 잔디 초록 (흰 글자 대비 4.8:1) */
  primary: '#43803A',
  'on-primary': '#FFFFFF',
  'accent-blue': '#2F5BD9',
  'accent-green': '#178A66',

  mint: '#97E9D0',
  'mint-check': '#1FA37C',
  done: '#34D3A0',
  'noti-dot': '#22C58B',
  'ongoing-dot': '#2FD3A2',

  selected: '#F0F6E8',
  today: '#F1F2F4',
  unchecked: '#B9C0CC',
  chevron: '#8A91A0',

  'tab-active': '#43803A',
  'tab-inactive': '#A3ABB8',
  /** 홈 배지: 레벨(파랑) / 포인트(노랑) */
  'badge-level': '#228FFF',
  'badge-point': '#FFB700',
  /** 활성 탭 알약, 아이콘 원 배경 (초록 테마로 바뀌어 지금은 연한 잔디색. 이름은 다음 정리 때 바꿈) */
  'soft-blue': '#EEF6E6',
  /** AI 상담 카드 마음이 발밑 그림자 (연한 보라빛 파랑 타원). 마이룸의 mascot-shadow(갈색)와 다른 색 */
  'counsel-mascot-shadow': '#C9D0EA',
  /** 홈 "이번 주 함께한 날" 꽃 도장: 함께한 날(노랑) / 아직 안 온 날(연회색) */
  'week-stamp': '#FFD54F',
  'week-stamp-off': '#EEF0F3',
  /** 홈 캐릭터 뒤 장식: 안쪽 원 / 새싹 잎 / 반짝이 별 / 연분홍 점 / 발밑 그림자 (큰 원은 soft-blue) */
  'home-ring-inner': '#F3F6FE',
  'home-leaf': '#BFE3B0',
  'home-sparkle': '#FBD15B',
  'home-dot-pink': '#F7C6D6',
  'home-figure-shadow': 'rgba(31, 38, 51, 0.08)',
  /** 홈 위쪽 날씨 장면: 하늘 위 진한 글자 / 보조 글자 */
  'home-sky-ink': '#16304F',
  'home-sky-ink-sub': '#2E4A6B',
  /** 마이룸에서 나갈 때 화면을 바래게 하는 흰 막 (구름은 이미지: assets/images/transition/cloud-wall.png) */
  cloud: '#FFFFFF',
  /** 하늘 위 반투명 칸(bg-chip)의 흰 테두리 */
  'glass-line': 'rgba(255, 255, 255, 0.9)',
  /** 홈 배지: 레벨(연하늘 + 진파랑 글자) / 포인트(연노랑 + 진갈색 글자) */
  'home-badge-level': '#CFE6F7',
  'home-badge-level-text': '#1F4E85',
  'home-badge-point': '#F6E27A',
  'home-badge-point-text': '#6E470C',
  /** 언덕 위 마음이 발밑 그림자 */
  'home-hill-shadow': 'rgba(50, 80, 40, 0.2)',
  /** 연한 선: 홈 완료한 돌봄 카드 테두리, 캐릭터 장식 점 (초록 테마) */
  'line-soft-blue': '#C9E0B5',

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
  /** 마음이 상태 게이지: 포만감(갈색) / 청결도(파랑) */
  'stat-fullness': '#B9824F',
  'stat-clean': '#4A9BE8',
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

  /* AI 상담 */
  /** 상담 기록 시간대 pill (배경 / 글자). 아침은 노랑 위라 흰 글자 대신 진갈색 */
  'session-morning': '#FFC83D',
  'session-morning-text': '#5A3B00',
  'session-lunch': '#3B8BF5',
  'session-evening': '#8B5CF6',
  'session-night': '#1E2448',
  'session-assessment': '#22A06B',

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
  /** 캘린더 칸의 마음 날씨 아이콘 (화창 → 비, 기분이 가라앉을수록 주황 → 파랑) */
  'weather-icon-sunny': '#F59E0B',
  'weather-icon-clear': '#F7C744',
  'weather-icon-partly': '#9AA8C2',
  'weather-icon-cloudy': '#7F8DA8',
  'weather-icon-rain': '#3B6EF5',
  /** 마음 기록 상세 카드: 날씨별 하늘색(위 → 흰색 그라데이션) · 빗방울 · 햇빛 · 반짝이 · 발밑 그림자 */
  'weather-sky-rain': '#D9E3F4',
  'weather-sky-cloudy': '#E3E7EF',
  'weather-sky-partly': '#DDEEFB',
  'weather-sky-clear': '#D8F3E8',
  'weather-sky-sunny': '#FFEDC2',
  'weather-drop': '#5B8DEF',
  'weather-glow': 'rgba(255, 205, 80, 0.5)',
  'weather-glow-fade': 'rgba(255, 205, 80, 0)',
  'weather-sparkle': '#FFC83D',
  'weather-floor': 'rgba(80, 100, 140, 0.12)',
  /** 마이룸 돌봄 "짠!" 연출: 수치 글자색(간식·씻기기·놀아주기·가방), 하트, 거품, 반짝이, 아이템 빛, 색종이 */
  'care-snack': '#F08A3C',
  'care-wash': '#2B95D6',
  'care-play': '#5DAE32',
  'care-item': '#E39A12',
  'care-heart': '#FF9A5A',
  'care-bubble-mid': '#DDF1FF',
  'care-bubble-edge': '#A9D8F6',
  'care-glint': '#E8F8FF',
  'care-glow': 'rgba(255, 226, 120, 0.85)',
  'care-glow-fade': 'rgba(255, 226, 120, 0)',
  'care-confetti-1': '#FF8FB1',
  'care-confetti-2': '#FFD84D',
  'care-confetti-3': '#7CC84F',
  'care-confetti-4': '#5BB4F0',
  'care-confetti-5': '#B58CFF',
  /** 캘린더 개인 일정 띠지 (병원 일정은 기존 hospital 색을 쓴다) */
  'bar-personal': '#FFF1B8',
  'bar-personal-text': '#6B5200',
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
  /** 마음 도감 스티커 다이어리 3권 (표지 / 책등 줄·버튼 / 잠금 탭) */
  'book-flower': '#8FA6F2',
  'book-flower-dark': '#5C76D6',
  'book-flower-clasp': '#6F89E6',
  'book-face': '#7FD3B8',
  'book-face-dark': '#3FA585',
  'book-face-clasp': '#5BBF9F',
  'book-snack': '#F6B77C',
  'book-snack-dark': '#E08A45',
  'book-snack-clasp': '#EE9F5E',
  /** 도감 메인 아래 카드 그림 배경 */
  'book-flower-bg': '#EEF2FF',
  'book-face-bg': '#E6F7F1',
  'book-snack-bg': '#FFF1E4',
  /** 도감 표지 영문 제목 글자색 (한 글자씩 돌아가며) */
  'book-letter-pink': '#FFB5C8',
  'book-letter-yellow': '#FFE08A',
  'book-letter-white': '#FFFFFF',
  'book-letter-mint': '#9FE3C5',
  'book-letter-peach': '#FFC48C',
  'book-letter-sky': '#BFE6FF',
  'book-letter-lilac': '#E2D4FF',
  /** 기록 탭 노트 책장: 머리 영역 미색 / 책이 서는 바닥 선 / 제목 글자(짙은 녹회색) / 노트 이름표 */
  'record-header': '#F4F3EC',
  'record-shelf': '#E4E1D6',
  'record-ink': '#2F3A2C',
  'record-ink-sub': '#9A7F6A',
  'book-label': '#FFFDF7',
  /** 기록 탭 노트 4색 (표지 / 책등·영문 제목) */
  'book-mood': '#F6D978',
  'book-mood-spine': '#E39A2A',
  'book-sleep': '#A9C6EE',
  'book-sleep-spine': '#4E7BC6',
  'book-diary': '#C6D79B',
  'book-diary-spine': '#7E9648',
  // 캘린더 노트: 건강·마음 앱이라 붉은 계열 대신 주황(호박색) 계열
  'book-calendar': '#F6C483',
  'book-calendar-spine': '#E8922E',
  /** 기록 탭 머리 책등 글자·아이콘 (표지색보다 진하게) */
  'book-mood-ink': '#8A5A12',
  'book-sleep-ink': '#2E5AA8',
  'book-diary-ink': '#4F6427',
  'book-calendar-ink': '#7A4A12',
  /** 기록 탭 머리 책 사이 얇은 띠 책 */
  'record-band-pink': '#F3B7DE',
  'record-band-lime': '#E3F0A6',
  /** 마이룸 위쪽 알약·이름표·숫자 */
  'room-pill-top': '#FFFDF7',
  'room-pill-bottom': '#F4E5C8',
  'room-pill-line': '#8A5A30',
  'room-ink': '#4A2E16',
  'room-ink-sub': '#6E4322',
  'room-label': 'rgba(74, 46, 22, 0.75)',
  'room-bar-track': '#E6D3B2',
  'room-bar-fill': '#6CC23D',
  'room-stat-outline': '#5A3214',
  /** 마이룸 아래 나무판·돌봄 타일·이중 테두리 이름표·가방 서랍 */
  'room-wood-top': '#C98C52',
  'room-wood-bottom': '#AE7140',
  'room-wood-line': '#7A4A26',
  'room-wood-grain': 'rgba(110, 67, 34, 0.18)',
  'room-tile-line': '#6E4322',
  'room-tile-top': '#FFF7E6',
  'room-tile-bottom': '#F3E2C3',
  'room-tile-shade': '#DCC49C',
  'room-tile-gloss': 'rgba(255, 255, 255, 0.55)',
  'room-tile-on-top': '#FFE27A',
  'room-tile-on-bottom': '#F7C443',
  'room-tile-on-shade': '#D99A1E',
  'room-free': '#7CC84F',
  'room-plate-outer': '#4A2F20',
  'room-plate-line': '#B48A66',
  'room-plate-top': '#6B4630',
  'room-plate-bottom': '#553623',
  'room-plate-text': '#F7EAD6',
  'room-drawer': '#FFF8EA',
  'room-slot-line': '#D9B48A',
  'room-slot-empty': '#E2CDA8',
  'room-slot-empty-bg': 'rgba(243, 226, 195, 0.35)',
  /** 마이룸 오른쪽 반투명 탭 (상점·도감) */
  'room-tab': 'rgba(255, 255, 255, 0.62)',
  'room-tab-line': 'rgba(255, 255, 255, 0.85)',
  /** 마이룸 결과·확인 창 (정보 칸, 경험치 태그, 결과 아이콘 액자, 초록 버튼) */
  'room-info': '#F3E4C8',
  'room-exp-bg': '#E9F7D9',
  'room-exp-text': '#3F8A22',
  'room-burst-center': '#FFF4C2',
  'room-burst-edge': '#FFD66B',
  'room-btn-green-top': '#9BDB6A',
  'room-btn-green-bottom': '#5FB43A',
  'room-btn-green-shade': '#3F8A22',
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

  /* 편의점 (간식 상점, 13번 상점 리뉴얼). 흰색 + 파랑 띠 + 노랑 포인트, 형광등처럼 밝게 */
  /** 간판 파랑 띠·주 버튼 */
  'cvs-blue': '#1F6FE0',
  'cvs-blue-deep': '#134A9C',
  /** 선반 가격 라벨 */
  'cvs-yellow': '#FFD84A',
  'cvs-yellow-line': '#D9A60C',
  /** 계산대 LCD (포인트 잔액) */
  'cvs-lcd-frame': '#2B313C',
  'cvs-lcd-bg': '#1C2A22',
  'cvs-lcd-text': '#9BF5AE',
  /** 영수증 종이·점선 */
  'cvs-paper': '#FFFFFF',
  'cvs-paper-line': '#C3C8D1',
  /** "입고 예정" 스티커·보유 수량 스티커 */
  'cvs-sticker': '#E8483A',
  /** 잠긴 간식 실루엣 */
  'cvs-silhouette': '#3B4356',

  /* 가구점 (쇼룸, 13번 상점 리뉴얼). 크림·월넛 갈색, 조명 아래 차분하게 */
  /** 표지판·주 버튼 월넛 */
  'furn-walnut': '#7A5236',
  'furn-walnut-deep': '#4E3322',
  /** 가격 태그·장부 카드 종이 */
  'furn-paper': '#FBF6EC',
  'furn-paper-line': '#D8C7AA',
  /** 보유 가구 "SOLD" 스티커 */
  'furn-sold': '#C8402F',
  /** 잠긴 가구 실루엣 */
  'furn-silhouette': '#5A4A3C',

  /* 미디자인 화면 (2026-12-06) */
  /** 연한 민트 배경 (완료·연결됨 안내) */
  'mint-bg': '#E0F8F1',
  /** 연한 민트 위 글자 — 대비 맞춤 색 */
  'mint-text': '#157A5B',
  /** 주황 안내 상자 (진행 중 요청 있음) */
  'warn-bg': '#FFF3E8',
  'warn-text': '#B4561C',
};

/** Noto Sans KR (src/app/_layout.tsx 에서 로드) */
const fontFamily = {
  regular: 'NotoSansKR_400Regular',
  medium: 'NotoSansKR_500Medium',
  bold: 'NotoSansKR_700Bold',
  /** 도감 표지 영문 제목 (영문 전용 글꼴, assets/fonts 에 파일로 넣음) */
  sniglet: 'Sniglet_800ExtraBold',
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
    /**
     * 마음이 크기. 바닥 가로(화면 폭 360 = 1)의 0.161 (design/마이룸_최종/미리보기 합성에서 원근을 걷어낸 값)에
     * 1.5배를 곱했다 (가구 furnitureAssets.ts 도 같은 배율). 세로·그림자는 기존 비율 유지.
     */
    mascotWidth: 87,
    mascotHeight: 114,
    mascotShadowWidth: 89,
    mascotShadowHeight: 20,
    /** 닫힌 시트 높이 = 나무판(careDockHeight 70) + 그 위로 타일·아이콘이 튀어나오는 자리(40) */
    sheetClosedHeight: 110,
    /** 닫힘 높이 중 나무판이 보이는 높이. 나머지(위쪽)는 비워서 돌봄 타일이 나무판 위로 걸쳐 올라오는 자리로 쓴다 */
    careDockHeight: 70,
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
