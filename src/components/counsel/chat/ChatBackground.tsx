import { Image, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';

import type { ChatExpression } from '@/apis/chat.api';
import { layout } from '@/theme';

const { backgroundWidth, backgroundHeight, mascot } = layout.chat;

const BACKGROUND_SOURCE = require('@/assets/images/counsel/chat-background.png');

/** 표정별 마음이 이미지. TODO: 표정 에셋(default·smile·big_smile·sad) 추가되면 연결 */
const MASCOT_SOURCES: Record<ChatExpression, ImageSourcePropType | null> = {
  default: null,
  smile: null,
  big_smile: null,
  sad: null,
};

interface ChatBackgroundProps {
  expression: ChatExpression;
}

/**
 * 서재 배경 + 의자 위 마음이.
 * 배경은 화면 하단 기준으로 cover 배치해서 의자·마음이가 입력창 근처에 고정되게 한다.
 */
export default function ChatBackground({ expression }: ChatBackgroundProps) {
  const { width, height } = useWindowDimensions();
  const scale = Math.max(width / backgroundWidth, height / backgroundHeight);
  const imageWidth = backgroundWidth * scale;
  const left = (width - imageWidth) / 2;
  const mascotSource = MASCOT_SOURCES[expression];

  // 화면 크기에 따라 계산한 위치 (런타임 값)
  const mascotFrame = {
    left: left + mascot.left * scale,
    bottom: (backgroundHeight - mascot.top - mascot.height) * scale,
    width: mascot.width * scale,
    height: mascot.height * scale,
  };

  return (
    <View className="absolute inset-0 bg-chat-cream" pointerEvents="none">
      <Image
        source={BACKGROUND_SOURCE}
        className="absolute bottom-0"
        style={{ left, width: imageWidth, height: backgroundHeight * scale }}
      />
      {mascotSource ? (
        <Image
          source={mascotSource}
          className="absolute"
          style={mascotFrame}
          resizeMode="contain"
          accessibilityLabel="마음이 캐릭터"
        />
      ) : (
        <View className="absolute rounded-card bg-placeholder/80" style={mascotFrame} />
      )}
    </View>
  );
}
