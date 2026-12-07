import type { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import type { CalendarSchedule } from '@/apis/calendar.api';
import { colors } from '@/theme';

type ScheduleType = CalendarSchedule['scheduleType'];

/** 일정 종류(schedule_type) → 이름·아이콘·색 (백엔드 enum 5개와 1:1) */
export const SCHEDULE_TYPE: Record<
  ScheduleType,
  { label: string; icon: ComponentProps<typeof MaterialCommunityIcons>['name']; tileClass: string; iconColor: string }
> = {
  counseling: { label: '정기 상담', icon: 'chat-outline', tileClass: 'bg-selected', iconColor: colors.primary },
  appointment: { label: '진료 예약', icon: 'calendar-check-outline', tileClass: 'bg-hospital-bg', iconColor: colors.hospital },
  exam: { label: '검사', icon: 'clipboard-text-outline', tileClass: 'bg-hospital-bg', iconColor: colors.hospital },
  notice: { label: '병원 공지', icon: 'bullhorn-outline', tileClass: 'bg-today', iconColor: colors['ink-sub'] },
  personal: { label: '개인 일정', icon: 'calendar-blank-outline', tileClass: 'bg-mint-bg', iconColor: colors['mint-check'] },
};
