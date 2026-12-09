import { Text, View } from 'react-native';

import RoundIconButton from '@/components/layout/RoundIconButton';
import { BOOK_TONE } from '@/components/record/NotebookCard';
import type { RecordBookId } from '@/constants/record';
import { cn } from '@/lib/utils';

/** 선반에 꽂힌 책등 4권 (높이·너비를 조금씩 다르게, 마지막 권은 기울임) */
const SPINES: { id: RecordBookId; label: string; size: string; tilt?: boolean }[] = [
  { id: 'mood', label: 'MOOD', size: 'h-24 w-[30px]' },
  { id: 'sleep', label: 'SLEEP', size: 'h-[108px] w-[34px]' },
  { id: 'diary', label: 'DIARY', size: 'h-[88px] w-7' },
  { id: 'calendar', label: 'CAL', size: 'h-[100px] w-8', tilt: true },
];

interface RecordShelfHeaderProps {
  /** "12월 9일 (수)" */
  dateText: string;
  doneCount: number;
  totalCount: number;
  onPressBack: () => void;
}

/** 기록 탭 윗부분 (2안 책등 선반): 뒤로가기·날짜 + "MY RECORDS / 마음이의 기록장" 제목·오늘 기록 수 + 책등 선반 */
export default function RecordShelfHeader({ dateText, doneCount, totalCount, onPressBack }: RecordShelfHeaderProps) {
  return (
    <View>
      <View className="h-12 flex-row items-center justify-between">
        <RoundIconButton icon="chevron-back" accessibilityLabel="뒤로가기" onPress={onPressBack} />
        <View className="h-[30px] justify-center rounded-full bg-surface px-3">
          <Text className="font-noto-bold text-12 text-record-ink">{dateText}</Text>
        </View>
      </View>

      <View className="mt-1.5 flex-row items-end justify-between">
        <View className="pb-[22px]">
          {/* 큰 제목: 글자 크기 토큰이 22까지라 30은 값을 직접 쓴다 */}
          <Text className="font-noto-bold text-[30px] leading-[33px] tracking-wide text-record-ink" accessibilityRole="header">
            {'MY\nRECORDS'}
          </Text>
          <Text className="mt-2 font-noto-bold text-17 text-ink" numberOfLines={1}>
            마음이의 기록장
          </Text>
          <Text className="mt-1.5 font-noto text-12 text-ink-sub">
            오늘 기록{' '}
            <Text className="font-noto-bold text-accent-blue">
              {doneCount} / {totalCount}
            </Text>
          </Text>
        </View>

        <View className="flex-row items-end gap-[5px] pr-1.5" accessible={false} importantForAccessibility="no-hide-descendants">
          {SPINES.map((spine) => (
            <View
              key={spine.id}
              className={cn(
                'items-center justify-between rounded py-2',
                spine.size,
                BOOK_TONE[spine.id].cover,
              )}
              // 마지막 책은 아래 왼쪽 모서리를 기준으로 살짝 기울인다 (회전 기준점은 className 으로 줄 수 없음)
              style={spine.tilt ? { transform: [{ rotate: '-9deg' }], transformOrigin: 'bottom left' } : undefined}
            >
              <View className={cn('h-[3px] w-[70%] rounded-full', BOOK_TONE[spine.id].spine)} />
              {/* 세로 글자: RN 에는 writing-mode 가 없어서 글자 줄을 -90도 돌려 세운다 */}
              <Text className={cn('-rotate-90 font-noto-bold text-10', BOOK_TONE[spine.id].label)} numberOfLines={1}>
                {spine.label}
              </Text>
              <View className={cn('h-[3px] w-[70%] rounded-full', BOOK_TONE[spine.id].spine)} />
            </View>
          ))}
        </View>
      </View>

      {/* 선반 판 */}
      <View className="-mx-1 h-2.5 rounded-t-[5px] bg-record-shelf" />
    </View>
  );
}
