import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { THINKING_PHRASES } from '@/components/counsel/chat/chatCopy';
import { layout } from '@/theme';

/** AI 답변 대기 중 문구. 일정 간격으로 다음 문구로 바뀐다 (시작 문구는 무작위) */
export default function ChatThinkingText() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * THINKING_PHRASES.length));

  useEffect(() => {
    const timer = setInterval(
      () => setIndex((prev) => (prev + 1) % THINKING_PHRASES.length),
      layout.chat.thinkingIntervalMs,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <Animated.View key={index} entering={FadeIn.duration(250)}>
      <Text className="font-noto text-15 text-ink-sub" accessibilityLiveRegion="polite">
        {THINKING_PHRASES[index]}
      </Text>
    </Animated.View>
  );
}
