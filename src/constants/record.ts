import type { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ImageSourcePropType } from 'react-native';

import type { EmojiName } from '@/components/common/Emoji';

/** 카드 색 계열 (보더·아이콘 원·아이콘 색) */
export type RecordMenuTone = 'blue' | 'mint';

export interface RecordMenu {
  id: string;
  title: string;
  description: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  tone: RecordMenuTone;
  banner: ImageSourcePropType;
  href: Href;
}

export const recordMenus: RecordMenu[] = [
  {
    id: 'diary',
    title: '일기',
    description: '오늘 하루를 한 줄로 남겨요',
    icon: 'document-text-outline',
    tone: 'blue',
    banner: require('@/assets/images/record/banner-diary.png'),
    href: '/record/diary',
  },
  {
    id: 'calendar',
    title: '캘린더',
    description: '날짜별 기록을 한눈에 봐요',
    icon: 'calendar-outline',
    tone: 'mint',
    banner: require('@/assets/images/record/banner-calendar.png'),
    href: '/record/calendar',
  },
];

/* ── 기록 탭 노트 책장 (화면-08 개편) ── */

export type RecordBookId = 'mood' | 'sleep' | 'diary' | 'calendar';

export interface RecordBook {
  id: RecordBookId;
  /** 노트 아래 한글 제목 */
  title: string;
  /** 표지 위 영문 제목 */
  label: string;
  /** 표지 가운데 3D 아이콘 */
  emoji: EmojiName;
  href: Href;
}

/** 표시 순서: 마음 날씨 → 수면 → 일기 → 캘린더 (2×2) */
export const recordBooks: RecordBook[] = [
  { id: 'mood', title: '마음 날씨', label: 'MOOD', emoji: 'sun_behind_small_cloud', href: '/record/emotion' },
  { id: 'sleep', title: '수면', label: 'SLEEP', emoji: 'crescent_moon', href: '/record/sleep' },
  { id: 'diary', title: '일기', label: 'DIARY', emoji: 'pencil', href: '/record/diary' },
  { id: 'calendar', title: '캘린더', label: 'CALENDAR', emoji: 'spiral_calendar', href: '/record/calendar' },
];
