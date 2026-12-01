import type { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ImageSourcePropType } from 'react-native';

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
