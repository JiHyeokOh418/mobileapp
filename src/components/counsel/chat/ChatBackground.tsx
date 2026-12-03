import { Image, useWindowDimensions, View } from 'react-native';

import type { ChatExpression } from '@/apis/chat.api';
import type { CharacterLayerParams } from '@/components/character/characterAssets';
import CharacterFigure from '@/components/character/CharacterFigure';
import { layout } from '@/theme';

const { backgroundWidth, backgroundHeight, mascot } = layout.chat;

const BACKGROUND_SOURCE = require('@/assets/images/counsel/chat-background.png');

/** AI 응답 표정 → 캐릭터 표정 id (CHARACTER_EXPRESSIONS) */
const CHAT_EXPRESSION_IDS: Record<ChatExpression, number> = {
  default: 1, // 기본
  smile: 2, // 웃는 눈
  big_smile: 3, // 활짝 웃음
  sad: 6, // 슬픔
};

interface ChatBackgroundProps {
  expression: ChatExpression;
  /** 레벨·꽃 종류. 표정은 expression 으로 정해진다 */
  character: Omit<CharacterLayerParams, 'expressionId'>;
}

/**
 * 서재 배경 + 의자 위 마음이.
 * 배경은 화면 하단 기준으로 cover 배치해서 의자·마음이가 입력창 근처에 고정되게 한다.
 */
export default function ChatBackground({ expression, character }: ChatBackgroundProps) {
  const { width, height } = useWindowDimensions();
  const scale = Math.max(width / backgroundWidth, height / backgroundHeight);
  const imageWidth = backgroundWidth * scale;
  const left = (width - imageWidth) / 2;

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
      <View className="absolute" style={mascotFrame}>
        <CharacterFigure
          {...character}
          expressionId={CHAT_EXPRESSION_IDS[expression]}
          className="h-full w-full"
          accessibilityLabel="마음이 캐릭터"
        />
      </View>
    </View>
  );
}
