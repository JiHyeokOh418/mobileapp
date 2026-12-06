import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { FlatList, Image, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ChatMessage } from '@/apis/chat.api';
import { EmptyView, ErrorView, LoadingView } from '@/components/common/StateView';
import TitleBar from '@/components/layout/TitleBar';
import { useCounselHistory, useSessionTranscript } from '@/hooks/useCounselHistory';
import { goBack } from '@/lib/navigation';
import { formatDate, formatMeridiemTime } from '@/lib/time';
import { colors, layout } from '@/theme';

const MASCOT = require('@/assets/images/mypage/mascot-default.png');

function Bubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <View className={isUser ? 'items-end' : 'flex-row gap-2'}>
      {!isUser && (
        <View className="h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-bubble-line bg-bubble">
          <Image source={MASCOT} className="h-8 w-8" resizeMode="contain" accessibilityLabel="마음이" />
        </View>
      )}
      <View className={isUser ? 'max-w-[80%] items-end' : 'max-w-[78%] items-start'}>
        <View className={isUser ? 'rounded-card bg-primary px-4 py-3' : 'rounded-card border border-bubble-line bg-bubble px-4 py-3'}>
          <Text className={isUser ? 'font-noto text-15 text-on-primary' : 'font-noto text-15 text-ink'}>{message.content}</Text>
        </View>
        <Text className="mt-1 font-noto text-11 text-ink-muted">{formatMeridiemTime(message.createdAt)}</Text>
      </View>
    </View>
  );
}

// 화면-07 지난 상담 대화 내용 (S2) — 읽기 전용
export default function CounselTranscript() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const sessionId = Number(id);
  const session = useCounselHistory().data?.find((s) => s.id === sessionId);
  const transcript = useSessionTranscript(sessionId);

  const title = session?.startedAt ? `${formatDate(session.startedAt)} 상담` : '지난 상담';
  const range =
    session?.startedAt && session.endedAt
      ? `${formatMeridiemTime(session.startedAt)} ~ ${formatMeridiemTime(session.endedAt).replace(/^오[전후] /, '')}`
      : null;

  return (
    <View className="flex-1 bg-app">
      <View className="px-4" style={{ paddingTop: insets.top + layout.screenPaddingTop }}>
        <TitleBar title={title} onPressBack={() => goBack('/counsel/history')} />
        {range ? <Text className="ml-14 font-noto text-12 text-ink-sub">{range}</Text> : null}
      </View>

      {transcript.isPending ? (
        <LoadingView />
      ) : transcript.isError ? (
        <ErrorView onRetry={() => transcript.refetch()} />
      ) : (
        <FlatList
          data={transcript.data}
          keyExtractor={(m) => String(m.id)}
          renderItem={({ item }) => <Bubble message={item} />}
          contentContainerClassName="gap-4 px-4 py-4"
          ListEmptyComponent={<EmptyView message="이 상담에는 남은 대화가 없어요" />}
        />
      )}

      <View className="flex-row items-center justify-center gap-1.5 border-t border-line py-4" style={{ paddingBottom: insets.bottom + 16 }}>
        <Ionicons name="lock-closed-outline" size={14} color={colors['ink-muted']} />
        <Text className="font-noto text-13 text-ink-muted">지난 상담은 읽기만 할 수 있어요</Text>
      </View>
    </View>
  );
}
