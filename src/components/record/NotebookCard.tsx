import { Pressable, Text, View } from 'react-native';

import Emoji from '@/components/common/Emoji';
import type { RecordBook, RecordBookId } from '@/constants/record';
import type { RecordBookStatus } from '@/hooks/useRecordSummary';
import { cn } from '@/lib/utils';

/** 노트 색 (표지 / 책등·영문 제목 / 진한 글자). NativeWind 는 클래스 이름을 조합하면 못 읽어서 통째로 적는다 */
export const BOOK_TONE: Record<RecordBookId, { cover: string; spine: string; label: string; ink: string }> = {
  mood: { cover: 'bg-book-mood', spine: 'bg-book-mood-spine', label: 'text-book-mood-spine', ink: 'text-book-mood-ink' },
  sleep: { cover: 'bg-book-sleep', spine: 'bg-book-sleep-spine', label: 'text-book-sleep-spine', ink: 'text-book-sleep-ink' },
  diary: { cover: 'bg-book-diary', spine: 'bg-book-diary-spine', label: 'text-book-diary-spine', ink: 'text-book-diary-ink' },
  calendar: { cover: 'bg-book-calendar', spine: 'bg-book-calendar-spine', label: 'text-book-calendar-spine', ink: 'text-book-calendar-ink' },
};

interface NotebookCardProps {
  book: RecordBook;
  status: RecordBookStatus;
  /** 이름표 글자 (예: "마음이 · 2026") */
  nameTag: string;
  onPress: () => void;
}

/** 기록 탭 노트 한 권: 표지(책등·영문 제목·3D 아이콘·이름표) + 아래 제목과 오늘 상태 */
export default function NotebookCard({ book, status, nameTag, onPress }: NotebookCardProps) {
  const tone = BOOK_TONE[book.id];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title}, ${status.prefix} ${status.value}`.trim()}
      onPress={onPress}
      className="flex-1 active:opacity-90"
    >
      <View
        className={cn(
          'h-[178px] items-center overflow-hidden rounded-l-[4px] rounded-r-[12px] pl-2.5 ios:shadow-card android:elevation-card',
          tone.cover,
        )}
      >
        {/* 책등 */}
        <View className={cn('absolute bottom-0 left-0 top-0 w-2.5', tone.spine)} />
        <Text className={cn('mt-3.5 font-noto-bold text-12 tracking-widest', tone.label)}>{book.label}</Text>
        <View className="flex-1 items-center justify-center">
          <Emoji name={book.emoji} size={64} />
        </View>
        <View className="mb-3.5 w-[82%] items-center rounded-[4px] border border-black/10 bg-book-label py-1">
          <Text className="font-noto text-10 text-ink-sub">{nameTag}</Text>
        </View>
      </View>

      <Text className="mt-2.5 font-noto-bold text-15 text-ink">{book.title}</Text>
      <Text className="mt-0.5 font-noto text-12 text-ink-sub" numberOfLines={1}>
        {status.prefix ? `${status.prefix} ` : ''}
        <Text className={cn('font-noto-bold', status.done ? 'text-accent-blue' : 'text-tab-inactive')}>{status.value}</Text>
      </Text>
    </Pressable>
  );
}
