import { Pressable, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import Emoji from '@/components/common/Emoji';
import { Grain } from '@/components/scene/sceneParts';
import type { RecordBook, RecordBookId } from '@/constants/record';
import type { RecordBookStatus } from '@/hooks/useRecordSummary';
import { cn } from '@/lib/utils';

/**
 * 노트 표지 색 (홈 하늘 장면과 같은 결: 파스텔 그라데이션 + 그레인 + 빛).
 * cover: 표지 왼쪽 위 → 오른쪽 아래 / spine: 책등 밝은 쪽 → 진한 쪽 (영문 라벨도 진한 쪽) / ink: 한글 제목.
 * 그림 색이라 토큰 대신 여기 둔다 (시안: 디자인 캔버스 "기록 탭 · 크림 테마")
 */
export const NOTEBOOK_PAPER: Record<RecordBookId, { cover: [string, string]; spine: [string, string]; ink: string }> = {
  mood: { cover: ['#FAE6A6', '#F0CB6C'], spine: ['#E8B35A', '#C98A2A'], ink: '#6E470C' },
  sleep: { cover: ['#CFE0F5', '#A3BFE6'], spine: ['#8EAEDF', '#4E78BE'], ink: '#1F3F7A' },
  diary: { cover: ['#DDE8BE', '#BED18F'], spine: ['#A6BC72', '#71883F'], ink: '#3F5220' },
  // 캘린더는 붉은 계열 대신 주황 (건강·마음 앱이라 빨강은 부정적인 느낌이 커서)
  calendar: { cover: ['#FDEBCB', '#F6C483'], spine: ['#F2B25E', '#E8922E'], ink: '#7A4A12' },
};

/** 표지 높이 (시안 232) */
const COVER_HEIGHT = 232;

interface NotebookCardProps {
  book: RecordBook;
  status: RecordBookStatus;
  onPress: () => void;
}

/**
 * 기록 탭 노트 한 권: 표지 안에 영문 라벨 · 한글 제목 · 3D 아이콘 · 오늘 상태.
 * 제목은 표지 색과 곱해지게(multiply) 그려 종이에 인쇄된 것처럼 보이게 한다
 */
export default function NotebookCard({ book, status, onPress }: NotebookCardProps) {
  const paper = NOTEBOOK_PAPER[book.id];

  return (
    // 그림자는 바깥 칸에 (안쪽 칸은 모서리 밖을 잘라 내서 그림자까지 잘린다)
    <View
      className="flex-1 rounded-l-[6px] rounded-r-[18px]"
      style={{ boxShadow: '0 10px 22px rgba(120, 90, 50, 0.14), 0 2px 4px rgba(120, 90, 50, 0.08)' }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${book.title}, ${status.prefix} ${status.value}`.trim()}
        onPress={onPress}
        className="overflow-hidden rounded-l-[6px] rounded-r-[18px] pb-3.5 pl-6 pr-3 pt-4 active:opacity-90"
        style={{
          height: COVER_HEIGHT,
          backgroundImage: `linear-gradient(160deg, ${paper.cover[0]} 0%, ${paper.cover[1]} 100%)`,
        }}
      >
        {/* 종이 광택 (왼쪽 위) · 구름처럼 번지는 빛 (오른쪽 아래) */}
        <View
          pointerEvents="none"
          className="absolute inset-0"
          style={{ backgroundImage: 'radial-gradient(circle at 28% 18%, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0) 55%)' }}
        />
        <View
          pointerEvents="none"
          className="absolute -bottom-[50px] -right-10 h-[150px] w-[150px] rounded-full"
          style={{ backgroundImage: 'radial-gradient(circle, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0) 70%)', transform: [{ scaleY: 0.73 }] }}
        />
        {/* 책등 + 바느질 점선 */}
        <View
          pointerEvents="none"
          className="absolute bottom-0 left-0 top-0 w-3"
          style={{ backgroundImage: `linear-gradient(90deg, ${paper.spine[1]} 0%, ${paper.spine[0]} 70%, rgba(255, 255, 255, 0.25) 100%)` }}
        />
        <Svg pointerEvents="none" width={2} height={COVER_HEIGHT - 20} style={{ position: 'absolute', left: 15, top: 10 }}>
          <Line x1={1} y1={0} x2={1} y2={COVER_HEIGHT - 20} stroke="rgba(255, 255, 255, 0.55)" strokeWidth={1.5} strokeDasharray="4 3" />
        </Svg>
        <Grain opacity={0.32} />

        {/* 제목: 표지 색과 곱해져 인쇄된 것처럼 + 아래 얇은 흰 빛 (눌러 찍은 느낌) */}
        <Text className="font-noto-bold text-10 tracking-widest" style={{ color: paper.spine[1], opacity: 0.85, mixBlendMode: 'multiply' }}>
          {book.label}
        </Text>
        <Text
          className="mt-px font-noto-bold text-17 leading-6"
          style={{
            color: paper.ink,
            opacity: 0.88,
            mixBlendMode: 'multiply',
            textShadowColor: 'rgba(255, 255, 255, 0.45)',
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: 0,
          }}
        >
          {book.title}
        </Text>

        {/* 3D 아이콘 + 뒤의 둥근 빛 */}
        <View className="flex-1 items-center justify-center">
          <View
            pointerEvents="none"
            className="absolute h-[108px] w-[108px] rounded-full"
            style={{ backgroundImage: 'radial-gradient(circle, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0) 70%)' }}
          />
          <Emoji name={book.emoji} size={72} />
        </View>

        {/* 오늘 상태: 반투명 크림 칸 */}
        <View className="items-center rounded-[10px] bg-book-label/70 px-1 py-1.5">
          <Text className="font-noto text-12 text-ink-sub" numberOfLines={1}>
            {status.prefix ? `${status.prefix} ` : ''}
            <Text className={cn('font-noto-bold', status.done ? 'text-primary' : 'text-ink-muted')}>{status.value}</Text>
          </Text>
        </View>
      </Pressable>
    </View>
  );
}
