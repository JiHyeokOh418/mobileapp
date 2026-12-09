import { Ionicons } from '@expo/vector-icons';
import { router, usePreventRemove } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, FlatList, Keyboard, Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedKeyboard, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ChatBackground from '@/components/counsel/chat/ChatBackground';
import ChatBubble from '@/components/counsel/chat/ChatBubble';
import ChatChip from '@/components/counsel/chat/ChatChip';
import ChatHeader from '@/components/counsel/chat/ChatHeader';
import ChatInput from '@/components/counsel/chat/ChatInput';
import ChatThinkingText from '@/components/counsel/chat/ChatThinkingText';
import {
  CHAT_LOAD_ERROR_TEXT,
  CHAT_LOADING_TEXT,
  LEAVE_CONFIRM,
} from '@/components/counsel/chat/chatCopy';
import { getCounselUnavailableText } from '@/components/counsel/counselAccessCopy';
import { DEFAULT_CHARACTER_LAYERS } from '@/components/character/characterProfile';
import { useCharacter } from '@/hooks/useCharacter';
import { useChatSession, type ChatItem } from '@/hooks/useChatSession';
import { formatClock, formatDayTime, formatMeridiemTime } from '@/lib/time';
import { colors, layout } from '@/theme';

// 화면-06 오늘의 상담 (AI 상담 채팅)
export default function CounselChat() {
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<ChatItem>>(null);
  // 마지막으로 맨 아래 이동을 했을 때의 로그 개수
  const scrolledCountRef = useRef(0);
  const chat = useChatSession();
  const character = useCharacter().data ?? DEFAULT_CHARACTER_LAYERS;
  const { session, loadState, unavailableAccess, isEnded, isOpening, pending, logItems, currentUser, currentAssistant } = chat;

  // 나가기를 확정했으면 더 이상 막지 않는다
  const [isLeaving, setIsLeaving] = useState(false);

  // 진행 중인 상담에서 나가면(뒤로가기 버튼·하드웨어 백·스와이프) 확인 후 이탈 종료 통지.
  // 막힌 이동은 navigation.dispatch 로 다시 보내면 또 막히므로, 막기를 해제하고 다시 실행하는 repeat() 를 쓴다.
  usePreventRemove(loadState === 'ready' && !isEnded && !isLeaving, ({ repeat }) => {
    Alert.alert(LEAVE_CONFIRM.title, LEAVE_CONFIRM.message, [
      { text: LEAVE_CONFIRM.cancel, style: 'cancel' },
      {
        text: LEAVE_CONFIRM.confirm,
        style: 'destructive',
        onPress: () => {
          setIsLeaving(true);
          chat.leave();
          repeat();
        },
      },
    ]);
  });

  // 키보드가 올라오면 화면 전체(배경 포함)를 키보드 높이만큼 위로 민다 (adjustPan 과 같은 효과).
  // 원래 하단 인셋 자리는 키보드가 덮으므로 그만큼 빼서 입력창이 키보드 바로 위에 붙게 한다.
  // TODO: useAnimatedKeyboard 는 Reanimated 에서 deprecated (권장: react-native-keyboard-controller). 라이브러리 도입 시 교체
  const keyboard = useAnimatedKeyboard();
  const bottomInset = insets.bottom;
  const panStyle = useAnimatedStyle(() => ({
    flex: 1,
    transform: [{ translateY: -Math.max(0, keyboard.height.value - bottomInset) }],
  }));

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.navigate('/counsel');
  };

  let statusText = '불러오는 중';
  if (loadState === 'error') statusText = '연결 안 됨';
  else if (loadState === 'unavailable') statusText = '참여할 수 없음';
  else if (session && isEnded) statusText = '상담 종료';
  else if (session?.startedAt) statusText = `진행 중 · ${formatMeridiemTime(session.startedAt)} 시작`;

  const isSending = pending?.status === 'sending';
  const shownUser = pending ?? currentUser;

  /** 아래쪽 AI 말풍선 내용 (로딩 / 에러 / 답변 대기 / 현재 답변) */
  const renderCurrentAssistant = () => {
    if (loadState === 'loading') {
      return <ChatBubble role="assistant" variant="current" text={CHAT_LOADING_TEXT} />;
    }
    if (loadState === 'unavailable' && unavailableAccess) {
      return <ChatBubble role="assistant" variant="current" text={getCounselUnavailableText(unavailableAccess)} />;
    }
    if (loadState === 'error') {
      return (
        <ChatBubble
          role="assistant"
          variant="current"
          text={CHAT_LOAD_ERROR_TEXT}
          footer={
            <Pressable accessibilityRole="button" onPress={chat.reload} hitSlop={8} className="px-1 active:opacity-70">
              <Text className="font-noto-bold text-13 text-primary">다시 시도</Text>
            </Pressable>
          }
        />
      );
    }
    // 답변 대기 또는 첫 인사 대기
    if (isSending || isOpening) {
      return (
        <ChatBubble role="assistant" variant="current">
          <ChatThinkingText />
        </ChatBubble>
      );
    }
    if (currentAssistant && !pending) {
      return (
        <ChatBubble
          role="assistant"
          variant="current"
          text={currentAssistant.content}
          time={formatClock(currentAssistant.createdAt)}
        />
      );
    }
    return null;
  };

  return (
    <View className="flex-1 overflow-hidden bg-chat-cream">
      <Animated.View style={panStyle}>
        <ChatBackground expression={chat.expression} character={character} />

        {/* 패딩은 상태바·하단 내비게이션 인셋 (런타임 값).
            FlatList 를 Pressable 로 감싸면 Android 에서 스크롤 제스처를 빼앗기므로,
            키보드 닫기는 로그 영역(드래그·빈 곳 탭)과 현재 대화 영역에서 따로 처리한다. */}
        <View
          className="flex-1"
          style={{ paddingTop: insets.top + layout.screenPaddingTop, paddingBottom: insets.bottom + layout.screenPaddingTop }}
        >
          <ChatHeader title="오늘의 상담" statusText={statusText} isActive={!isEnded && loadState !== 'error' && loadState !== 'unavailable'} onPressBack={handleBack} />

          {/* 지난 대화 로그 */}
          <FlatList
            ref={listRef}
            data={logItems}
            keyExtractor={(item) => item.key}
            className="mt-2 flex-1"
            contentContainerClassName="gap-2.5 px-4 pb-3 pt-2"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            onContentSizeChange={() => {
              // 로그 개수가 바뀌었을 때만 맨 아래로 이동 (스크롤 중 크기 변화로 끌려 내려가지 않게)
              if (logItems.length === scrolledCountRef.current) return;
              scrolledCountRef.current = logItems.length;
              listRef.current?.scrollToEnd({ animated: true });
            }}
            ListHeaderComponent={session?.startedAt ? <ChatChip label={formatDayTime(session.startedAt)} /> : undefined}
            renderItem={({ item }) => (
              <ChatBubble role={item.role} variant="log" text={item.content} time={formatClock(item.createdAt)} />
            )}
          />

          {/* 현재 대화: 위 = 마음이 말, 아래 오른쪽 = 직전 내 말 (왼쪽 아래는 의자 위 마음이 자리).
              빈 곳을 누르면 키보드를 닫는다. 안쪽 버튼은 자기 터치를 먼저 처리한다. */}
          <Pressable onPress={Keyboard.dismiss} accessible={false} className="px-4">
            {/* 로그와 같이 스크롤되지 않도록 리스트 밖에 고정 */}
            {logItems.length > 0 && <ChatChip label="현재 대화" className="mb-2.5" withLines />}
            <View className="ml-7 self-start">{renderCurrentAssistant()}</View>
            <View className="flex-row items-end justify-end" style={{ height: layout.chat.mascotRowHeight }}>
              {shownUser && (
                <ChatBubble
                  role="user"
                  variant="current"
                  text={shownUser.content}
                  time={formatClock(shownUser.createdAt)}
                  footer={
                    pending?.status === 'failed' ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="메시지 다시 보내기"
                        onPress={chat.retry}
                        hitSlop={8}
                        className="flex-row items-center gap-1 px-1 active:opacity-70"
                      >
                        <Ionicons name="refresh" size={14} color={colors.primary} />
                        <Text className="font-noto-bold text-12 text-primary">전송 실패 · 다시 보내기</Text>
                      </Pressable>
                    ) : null
                  }
                />
              )}
            </View>
          </Pressable>

          <View className="mt-5">
            <ChatInput
              onSend={chat.send}
              disabled={loadState !== 'ready' || isEnded || isOpening}
              isSending={isSending}
              isEnded={isEnded}
            />
          </View>
        </View>
      </Animated.View>
    </View>
  );
}
