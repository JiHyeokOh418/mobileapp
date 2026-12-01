import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { CHAT_ENDED_PLACEHOLDER, CHAT_INPUT_PLACEHOLDER } from '@/components/counsel/chat/chatCopy';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

/** 서버 SendMessageRequestDTO.content 최대 길이 */
const MAX_LENGTH = 2000;

interface ChatInputProps {
  onSend: (text: string) => void;
  /** 상담 종료·로딩 등으로 입력 자체를 막음 */
  disabled: boolean;
  /** 답변 대기 중: 입력은 되지만 전송은 막음 */
  isSending: boolean;
  isEnded: boolean;
}

/** 하단 입력창 + 전송 버튼 */
export default function ChatInput({ onSend, disabled, isSending, isEnded }: ChatInputProps) {
  const [text, setText] = useState('');
  const canSend = !disabled && !isSending && text.trim().length > 0;

  const submit = () => {
    if (!canSend) return;
    onSend(text);
    setText('');
  };

  return (
    <View className="flex-row items-center gap-2 px-4">
      <TextInput
        value={text}
        onChangeText={setText}
        editable={!disabled}
        placeholder={isEnded ? CHAT_ENDED_PLACEHOLDER : CHAT_INPUT_PLACEHOLDER}
        placeholderTextColor={colors['ink-sub']}
        maxLength={MAX_LENGTH}
        returnKeyType="send"
        onSubmitEditing={submit}
        submitBehavior="submit"
        accessibilityLabel="메시지 입력"
        className="h-11 flex-1 rounded-full border-2 border-chat-input-line bg-chat-cream px-4 py-0 font-noto text-15 text-ink"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="보내기"
        accessibilityState={{ disabled: !canSend }}
        disabled={!canSend}
        onPress={submit}
        className={cn(
          'h-11 w-11 items-center justify-center rounded-full bg-chat-user active:opacity-80',
          !canSend && 'opacity-50',
        )}
      >
        <Ionicons name="arrow-up" size={24} color={colors['chat-send-icon']} />
      </Pressable>
    </View>
  );
}
