import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Linking, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiError } from '@/apis/client';
import { CARE_MESSAGE_MAX, type CareMessage } from '@/apis/careRequest.api';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import RoundIconButton from '@/components/layout/RoundIconButton';
import { useCareMessages, useMyCareRequest, useSendCareMessage } from '@/hooks/useCareRequest';
import { goBack } from '@/lib/navigation';
import { formatDate, formatMeridiemTime, isSameDay } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

function Bubble({ message, showDate }: { message: CareMessage; showDate: boolean }) {
  const mine = message.senderRole === 'patient';
  return (
    <View>
      {showDate && (
        <View className="my-2 self-center rounded-full bg-today px-3 py-1">
          <Text className="font-noto text-12 text-ink-sub">{formatDate(message.createdAt)}</Text>
        </View>
      )}
      <View className={cn('flex-row items-end gap-1.5', mine && 'justify-end')}>
        {mine && (
          <View className="items-end">
            {message.readAt ? <Text className="font-noto text-11 text-ink-muted">읽음</Text> : null}
            <Text className="font-noto text-11 text-ink-muted">{formatMeridiemTime(message.createdAt)}</Text>
          </View>
        )}
        <View
          className={cn(
            'max-w-[72%] rounded-card px-4 py-3',
            mine ? 'bg-primary' : 'border border-line bg-surface',
          )}
        >
          <Text className={cn('font-noto text-15', mine ? 'text-on-primary' : 'text-ink')}>{message.content}</Text>
        </View>
        {!mine && <Text className="font-noto text-11 text-ink-muted">{formatMeridiemTime(message.createdAt)}</Text>}
      </View>
    </View>
  );
}

function sendErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 409) return '지금은 메시지를 보낼 수 없는 요청이에요';
  if (error instanceof ApiError && error.status === 429) return '메시지를 조금 천천히 보내 주세요';
  return '메시지를 보내지 못했어요. 다시 시도해 주세요';
}

// 화면-26 예약 채팅 (S8)
export default function BookingChat() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const requestId = Number(id);
  const messages = useCareMessages(requestId);
  const send = useSendCareMessage(requestId);
  // 병원 이름·전화번호는 /me(연결됨)에서만 알 수 있다. 예약 확정 뒤에는 비어 있다
  const request = useMyCareRequest().data;
  const hospital = request?.requestId === requestId ? request.hospital : null;
  const [text, setText] = useState('');
  const listRef = useRef<FlatList<CareMessage>>(null);

  const count = messages.data?.length ?? 0;
  useEffect(() => {
    if (count) setTimeout(() => listRef.current?.scrollToEnd({ animated: false }), 0);
  }, [count]);

  const canSend = text.trim().length > 0 && !send.isPending;
  const submit = () => {
    if (!canSend) return;
    send.mutate(text.trim(), { onSuccess: () => setText('') });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-app">
      <View className="h-12 flex-row items-center gap-3 px-4" style={{ marginTop: insets.top + layout.screenPaddingTop }}>
        <RoundIconButton icon="chevron-back" accessibilityLabel="뒤로가기" onPress={() => goBack('/care/waiting')} />
        <View className="flex-1">
          <Text className="font-noto-bold text-17 text-ink" numberOfLines={1} accessibilityRole="header">
            {hospital?.name ?? '예약 채팅'}
          </Text>
          <Text className="font-noto text-12 text-ink-sub">진료 날짜를 정하는 채팅이에요</Text>
        </View>
        {hospital?.phone ? (
          <RoundIconButton icon="call-outline" accessibilityLabel="병원에 전화하기" onPress={() => void Linking.openURL(`tel:${hospital.phone}`)} />
        ) : null}
      </View>

      {messages.isPending ? (
        <LoadingView />
      ) : messages.isError ? (
        <ErrorView onRetry={() => messages.refetch()} />
      ) : (
        <FlatList
          ref={listRef}
          data={messages.data}
          keyExtractor={(m) => String(m.messageId)}
          contentContainerClassName="grow gap-3 px-4 py-4"
          renderItem={({ item, index }) => (
            <Bubble message={item} showDate={index === 0 || !isSameDay(messages.data[index - 1].createdAt, item.createdAt)} />
          )}
          ListEmptyComponent={
            <Text className="mt-10 text-center font-noto text-14 text-ink-sub">병원에 편하게 먼저 인사를 건네도 괜찮아요</Text>
          }
        />
      )}

      {send.isError ? <Text className="px-4 pb-1 font-noto text-12 text-danger">{sendErrorMessage(send.error)}</Text> : null}
      <View className="flex-row items-center gap-2 border-t border-line bg-surface px-4 pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
        <TextInput
          value={text}
          onChangeText={setText}
          maxLength={CARE_MESSAGE_MAX}
          placeholder="메시지를 입력하세요"
          placeholderTextColor={colors['ink-faint']}
          accessibilityLabel="메시지 입력"
          multiline
          className="max-h-24 min-h-[44px] flex-1 rounded-full bg-app px-4 py-2.5 font-noto text-ink"
          style={{ fontSize: 15 }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="보내기"
          accessibilityState={{ disabled: !canSend }}
          disabled={!canSend}
          onPress={submit}
          className={cn('h-11 w-11 items-center justify-center rounded-full bg-primary active:opacity-80', !canSend && 'opacity-40')}
        >
          {send.isPending ? <ActivityIndicator color={colors['on-primary']} /> : <Ionicons name="arrow-forward" size={22} color={colors['on-primary']} />}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
