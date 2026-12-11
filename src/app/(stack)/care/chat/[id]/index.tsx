import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Linking, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiError } from '@/apis/client';
import { CARE_MESSAGE_MAX, type CareMessage, type LatestCareRequest } from '@/apis/careRequest.api';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import BackButton from '@/components/layout/BackButton';
import RoundIconButton from '@/components/layout/RoundIconButton';
import { useCareMessages, useLatestCareRequest, useSendCareMessage } from '@/hooks/useCareRequest';
import { goBack } from '@/lib/navigation';
import { formatDate, formatDateTime, formatMeridiemTime, isSameDay } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

type Appointment = NonNullable<LatestCareRequest['appointment']>;
/** 채팅 목록 한 줄: 메시지 또는 예약 확정 카드 */
type ChatRow = { kind: 'message'; message: CareMessage; createdAt: string } | { kind: 'booked'; appointment: Appointment; createdAt: string };

function DateChip({ iso }: { iso: string }) {
  return (
    <View className="my-2 self-center rounded-full bg-today px-3 py-1">
      <Text className="font-noto text-12 text-ink-sub">{formatDate(iso)}</Text>
    </View>
  );
}

/** 예약 확정 카드 (누르면 S9) */
function BookedCard({ appointment }: { appointment: Appointment }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`진료 예약이 확정됐어요, ${formatDateTime(appointment.scheduledAt)}, 예약 보기`}
      onPress={() => router.push({ pathname: '/care/confirm/[id]', params: { id: appointment.appointmentId } })}
      className="flex-row items-center gap-3 self-center rounded-card border border-line-mint bg-mint-bg px-4 py-3 active:opacity-80"
    >
      <Ionicons name="calendar-outline" size={20} color={colors['mint-text']} />
      <View>
        <Text className="font-noto-bold text-14 text-mint-text">진료 예약이 확정됐어요</Text>
        <Text className="mt-0.5 font-noto text-12 text-ink-sub">{formatDateTime(appointment.scheduledAt)}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors['ink-sub']} />
    </Pressable>
  );
}

function Bubble({ message, senderLabel }: { message: CareMessage; senderLabel: string | null }) {
  const mine = message.senderRole === 'patient';
  return (
    <View>
      {!mine && senderLabel ? <Text className="mb-1 font-noto text-12 text-ink-sub">{senderLabel}</Text> : null}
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
  // 병원 이름·전화번호·예약은 가장 최근 요청이 이 채팅일 때만 안다 (연결됨·예약됨이면 병원이 있다)
  const latest = useLatestCareRequest().data;
  const request = latest?.requestId === requestId ? latest : null;
  const hospital = request?.hospital ?? null;
  const [text, setText] = useState('');
  const listRef = useRef<FlatList<ChatRow>>(null);

  // 예약 확정 카드는 예약이 만들어진 시각 위치에 끼워 넣는다 (취소된 예약은 넣지 않음)
  const appointment = request?.appointment && request.appointment.status !== 'cancelled' ? request.appointment : null;
  const rows: ChatRow[] = (messages.data ?? []).map((m) => ({ kind: 'message', message: m, createdAt: m.createdAt }));
  if (appointment) {
    const at = rows.findIndex((r) => new Date(r.createdAt) > new Date(appointment.createdAt));
    rows.splice(at === -1 ? rows.length : at, 0, { kind: 'booked', appointment, createdAt: appointment.createdAt });
  }

  const count = rows.length;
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
        <BackButton onPress={() => goBack('/care/waiting')} />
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
          data={rows}
          keyExtractor={(r) => (r.kind === 'message' ? String(r.message.messageId) : `booked-${r.appointment.appointmentId}`)}
          contentContainerClassName="grow gap-3 px-4 py-4"
          renderItem={({ item, index }) => (
            <View>
              {(index === 0 || !isSameDay(rows[index - 1].createdAt, item.createdAt)) && <DateChip iso={item.createdAt} />}
              {item.kind === 'message' ? (
                <Bubble message={item.message} senderLabel={item.message.senderName ?? hospital?.name ?? null} />
              ) : (
                <BookedCard appointment={item.appointment} />
              )}
            </View>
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
          className="max-h-24 min-h-[44px] flex-1 rounded-full bg-fill px-4 py-2.5 font-noto text-ink"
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
