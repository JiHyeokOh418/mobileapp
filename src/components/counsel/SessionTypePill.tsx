import { Text, View } from 'react-native';

import { cn } from '@/lib/utils';

interface SessionTypeStyle {
  label: string;
  bg: string;
  text: string;
}

/** 서버 session_type → pill 라벨·색. counseling(예전 하루 1회 상담) 등 목록에 없는 값은 pill 을 그리지 않는다 */
const SESSION_TYPE_STYLES: Record<string, SessionTypeStyle> = {
  morning: { label: '아침', bg: 'bg-session-morning', text: 'text-session-morning-text' },
  lunch: { label: '점심', bg: 'bg-session-lunch', text: 'text-on-primary' },
  evening: { label: '저녁', bg: 'bg-session-evening', text: 'text-on-primary' },
  night: { label: '밤', bg: 'bg-session-night', text: 'text-on-primary' },
  assessment: { label: '척도', bg: 'bg-session-assessment', text: 'text-on-primary' },
  intake: { label: '문진', bg: 'bg-today', text: 'text-ink-sub' },
};

/** 접근성 라벨용 이름 ("아침", "척도" ...). 표시하지 않는 종류면 null */
export function getSessionTypeLabel(sessionType: string): string | null {
  return SESSION_TYPE_STYLES[sessionType]?.label ?? null;
}

/** 상담 기록 날짜 옆 시간대 pill (아침·점심·저녁·밤·척도·문진). 크기는 GrayTag("중간 종료")와 같다 */
export default function SessionTypePill({ sessionType }: { sessionType: string }) {
  const style = SESSION_TYPE_STYLES[sessionType];
  if (!style) return null;
  return (
    <View className={cn('rounded-full px-2 py-0.5', style.bg)}>
      <Text className={cn('font-noto-medium text-11', style.text)}>{style.label}</Text>
    </View>
  );
}
