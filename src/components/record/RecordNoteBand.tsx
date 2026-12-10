import { Text, View } from 'react-native';

import Emoji from '@/components/common/Emoji';
import { recordBooks, type RecordBookId } from '@/constants/record';
import { cn } from '@/lib/utils';

/** 노트 색 (표지 / 책등 / 진한 글자). NativeWind 는 클래스 이름을 조합하면 못 읽어서 통째로 적는다 */
const BOOK_TONE: Record<RecordBookId, { cover: string; spine: string; ink: string }> = {
  mood: { cover: 'bg-book-mood', spine: 'bg-book-mood-spine', ink: 'text-book-mood-ink' },
  sleep: { cover: 'bg-book-sleep', spine: 'bg-book-sleep-spine', ink: 'text-book-sleep-ink' },
  diary: { cover: 'bg-book-diary', spine: 'bg-book-diary-spine', ink: 'text-book-diary-ink' },
  calendar: { cover: 'bg-book-calendar', spine: 'bg-book-calendar-spine', ink: 'text-book-calendar-ink' },
};

interface RecordNoteBandProps {
  id: RecordBookId;
  /** 막대 옆 태그 (예: "수면 노트") */
  tag: string;
  /** 영문 제목 아래 부제 */
  sub: string;
  /** 책 표지 이름표 (예: "마음이 · 2026") */
  nameTag: string;
}

/** 수면·일기·캘린더 위쪽 노트 띠: 태그·영문 제목·부제 + 오른쪽 기운 책 표지. ScreenContainer 여백 밖까지 채운다 */
export default function RecordNoteBand({ id, tag, sub, nameTag }: RecordNoteBandProps) {
  const tone = BOOK_TONE[id];
  const book = recordBooks.find((b) => b.id === id)!;

  return (
    <View
      accessibilityRole="header"
      accessibilityLabel={`${tag}, ${sub}`}
      className="-mx-4 mt-2 flex-row items-end justify-between border-b border-record-shelf bg-record-header px-4 pb-[18px] pt-5"
    >
      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <View className={cn('h-1 w-[18px] rounded-full', tone.spine)} />
          <Text className={cn('font-noto-bold text-12', tone.ink)}>{tag}</Text>
        </View>
        <Text className="mt-1.5 font-noto-bold text-[30px] leading-[34px] tracking-[4px] text-record-ink">{book.label}</Text>
        <Text className="mt-1.5 font-noto text-12 text-ink-sub">{sub}</Text>
      </View>

      {/* 책 표지: 4도 기울기, 왼쪽 책등, 가운데 3D 아이콘, 아래 이름표 */}
      <View
        className={cn('h-[92px] w-[66px] items-center justify-center gap-1.5 rounded-l-[4px] rounded-r-[8px] pl-2.5 ios:shadow-card android:elevation-card', tone.cover)}
        style={{ transform: [{ rotate: '4deg' }] }}
      >
        <View className={cn('absolute bottom-0 left-0 top-0 w-[9px] rounded-l-[4px]', tone.spine)} />
        <Emoji name={book.emoji} size={30} />
        <View className="rounded-[3px] bg-book-label px-1 py-0.5">
          <Text className="font-noto-bold text-[7px] leading-[9px] text-record-ink" numberOfLines={1}>
            {nameTag}
          </Text>
        </View>
      </View>
    </View>
  );
}
