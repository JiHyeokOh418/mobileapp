import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import type { MessageRole } from '@/apis/chat.api';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface ChatBubbleProps {
  role: MessageRole;
  /** log: 위쪽 지난 대화(작게) / current: 아래쪽 현재 대화(크게) */
  variant: 'log' | 'current';
  text?: string;
  /** text 대신 직접 그릴 내용 ("말 고르는 중…" 등) */
  children?: ReactNode;
  /** "09:21" */
  time?: string;
  /** 말풍선 아래 추가 요소 (전송 실패 → 다시 보내기 등) */
  footer?: ReactNode;
}

function TimeText({ time }: { time?: string }) {
  if (!time) return null;
  return <Text className="font-noto text-10 text-ink-sub">{time}</Text>;
}

/** 마음이(AI) 아바타: 초록 테두리 원 + 잎 */
function AssistantAvatar() {
  return (
    <View className="h-7 w-7 items-center justify-center rounded-full border-2 border-ongoing-dot bg-surface">
      <Ionicons name="leaf" size={14} color={colors['accent-mint']} />
    </View>
  );
}

export default function ChatBubble({ role, variant, text, children, time, footer }: ChatBubbleProps) {
  const isUser = role === 'user';
  const isLog = variant === 'log';

  const body = (
    <View
      className={cn(
        isLog ? 'max-w-[232px] rounded-card px-3.5 py-2' : 'max-w-[248px] rounded-card-lg px-4 py-3',
        isUser ? (isLog ? 'bg-chat-user/90' : 'bg-chat-user') : isLog ? 'bg-chat-cream/90' : 'bg-chat-cream',
        !isLog && 'ios:shadow-card android:elevation-card',
      )}
    >
      {text !== undefined ? (
        <Text className={cn('font-noto text-ink', isLog ? 'text-14' : 'text-15')}>{text}</Text>
      ) : (
        children
      )}
    </View>
  );

  // 지난 대화: 시간은 말풍선 옆 (AI 는 아바타 포함)
  if (isLog) {
    return (
      <View className={cn('flex-row items-end gap-1.5', isUser && 'justify-end')}>
        {isUser ? <TimeText time={time} /> : <AssistantAvatar />}
        {body}
        {!isUser && <TimeText time={time} />}
      </View>
    );
  }

  // 현재 대화: 시간은 말풍선 아래
  return (
    <View className={cn('gap-1', isUser ? 'items-end' : 'items-start')}>
      {body}
      <View className="px-1">
        <TimeText time={time} />
      </View>
      {footer}
    </View>
  );
}
