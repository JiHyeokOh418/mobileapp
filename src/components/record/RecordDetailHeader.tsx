import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Line } from 'react-native-svg';

import Emoji from '@/components/common/Emoji';
import HomeSkyScene from '@/components/home/HomeSkyScene';
import BackButton from '@/components/layout/BackButton';
import { NOTEBOOK_PAPER } from '@/components/record/NotebookCard';
import { Grain } from '@/components/scene/sceneParts';
import type { HomeSceneId } from '@/constants/homeScene';
import { recordBooks, type RecordBookId } from '@/constants/record';
import { colors, layout } from '@/theme';

/** 하늘 띠 높이 (상태바 제외). 노트 표지가 띠 아래쪽에 겹쳐 올라온다 */
const BAND_HEIGHT = 118;
/** 홈 하늘 장면을 그대로 깔고 위쪽만 잘라 쓴다 */
const SCENE_HEIGHT = 551;
/** ScreenContainer 의 좌우 여백 (하늘 띠는 화면 끝까지 꽉 채운다) */
const SCREEN_PADDING_X = 16;
/** 노트 표지: 높이 · 하늘 띠에 겹치는 만큼 */
const COVER_HEIGHT = 112;
const COVER_OVERLAP = 40;
const COVER_SHADOW = '0px 12px 24px rgba(120, 90, 50, 0.14), 0px 2px 4px rgba(120, 90, 50, 0.08)';
/** 표지 아래 작성 탭 바탕 (노트 색을 아주 연하게) */
const WRITE_TAB_BG: Record<RecordBookId, string> = {
  mood: '#FFF4D8',
  sleep: '#EEF4FC',
  diary: '#F1F6E4',
  calendar: '#FEF3E3',
};

/** 하늘 띠 위 오른쪽 둥근 버튼 (+ · 연필 등): 뒤로가기 유리 버튼과 같은 모양 */
export function GlassRoundButton({
  accessibilityLabel,
  onPress,
  children,
}: {
  accessibilityLabel: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full border border-glass-line bg-chip active:opacity-70"
    >
      {children}
    </Pressable>
  );
}

interface RecordDetailHeaderProps {
  /** 오늘 마음 날씨 (기록이 없으면 none) */
  sceneId: HomeSceneId;
  /** 어느 노트인지 (표지 색·영문 이름·아이콘) */
  bookId: RecordBookId;
  title: string;
  onPressBack: () => void;
  /** close: 쓰기 화면처럼 닫기(X) */
  backIcon?: 'back' | 'close';
  right?: ReactNode;
  /** 표지 큰 글씨 20 (그 노트의 가장 중요한 숫자: "7시간 20분", "이번 주 3일" 등). 없으면 표지 없이 하늘 띠만 */
  headline?: string;
  /** 표지 작은 설명 한 줄 */
  detail?: string;
  /** 표지 아래 작성 탭 ("+ 오늘 수면 기록하기" 등). 오른쪽 위 버튼 대신 쓴다 */
  action?: { label: string; icon?: 'add' | 'pencil'; onPress: () => void };
}

/**
 * 기록 상세 화면 위쪽 (수면·마음 일기·캘린더): 하늘 띠(뒤로가기·제목·오른쪽 버튼) + 그 노트의 표지 카드.
 * 기록 탭에서 노트를 눌러 들어오면 그 노트를 펼친 것처럼 이어지게, 기록 탭 노트와 같은 색·질감을 쓴다.
 * (예전 베이지 띠 RecordNoteBand 를 대신한다)
 */
export default function RecordDetailHeader({
  sceneId,
  bookId,
  title,
  onPressBack,
  backIcon = 'back',
  right,
  headline,
  detail,
  action,
}: RecordDetailHeaderProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const paper = NOTEBOOK_PAPER[bookId];
  const book = recordBooks.find((b) => b.id === bookId)!;
  const coverWidth = width - SCREEN_PADDING_X * 2;

  return (
    <>
      <View
        className="overflow-hidden"
        // 하늘이 화면 끝까지 차도록 ScreenContainer 의 여백만큼 밖으로 (상단 인셋은 className 으로 줄 수 없어 style)
        style={{
          height: insets.top + BAND_HEIGHT,
          marginHorizontal: -SCREEN_PADDING_X,
          marginTop: -(insets.top + layout.screenPaddingTop),
        }}
      >
        <HomeSkyScene id={sceneId} height={SCENE_HEIGHT} />
        <View
          pointerEvents="none"
          className="absolute inset-x-0 bottom-0 h-[90px]"
          style={{ backgroundImage: `linear-gradient(180deg, rgba(255, 249, 238, 0) 0%, ${colors.app} 100%)` }}
        />
        {/* 머리 줄은 다른 화면과 같은 자리: 상태바 + 12 에서 시작하는 높이 48 줄 */}
        <View className="h-12 flex-row items-center gap-3 px-4" style={{ marginTop: insets.top + layout.screenPaddingTop }}>
          <BackButton tone="glass" icon={backIcon} onPress={onPressBack} />
          <Text className="flex-1 font-noto-bold text-20 text-home-sky-ink" accessibilityRole="header" numberOfLines={1}>
            {title}
          </Text>
          {right}
        </View>
      </View>

      {headline !== undefined && (
        // 노트 표지 (그림자는 바깥 칸에: 안쪽 칸은 모서리 밖을 잘라 내서 그림자까지 잘린다)
        <View
          className="rounded-l-[6px] rounded-r-[20px]"
          style={{ marginTop: -COVER_OVERLAP, height: COVER_HEIGHT, boxShadow: COVER_SHADOW }}
          accessible
          accessibilityLabel={[book.title, headline, detail].filter(Boolean).join(', ')}
        >
          <View
            className="flex-1 flex-row items-center gap-3 overflow-hidden rounded-l-[6px] rounded-r-[20px] pl-[30px] pr-[18px]"
            style={{ backgroundImage: `linear-gradient(160deg, ${paper.cover[0]} 0%, ${paper.cover[1]} 100%)` }}
          >
            {/* 종이 광택 · 책등 · 바느질 점선 · 그레인 (기록 탭 노트와 같은 표지) */}
            <View
              pointerEvents="none"
              className="absolute inset-0"
              style={{ backgroundImage: 'radial-gradient(circle at 22% 14%, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0) 50%)' }}
            />
            <View
              pointerEvents="none"
              className="absolute bottom-0 left-0 top-0 w-[13px]"
              style={{ backgroundImage: `linear-gradient(90deg, ${paper.spine[1]} 0%, ${paper.spine[0]} 70%, rgba(255, 255, 255, 0.25) 100%)` }}
            />
            <Svg pointerEvents="none" width={2} height={COVER_HEIGHT - 20} style={{ position: 'absolute', left: 18, top: 10 }}>
              <Line x1={1} y1={0} x2={1} y2={COVER_HEIGHT - 20} stroke="rgba(255, 255, 255, 0.6)" strokeWidth={1.5} strokeDasharray="4 3" />
            </Svg>
            {/* 표지가 그레인 그림(256)보다 넓어서 크기를 직접 준다 */}
            <Grain width={coverWidth} height={COVER_HEIGHT} opacity={0.32} />

            <View className="min-w-0 flex-1">
              <Text className="font-noto-bold text-10 tracking-[3px]" style={{ color: paper.spine[1], opacity: 0.9, mixBlendMode: 'multiply' }}>
                {book.label}
              </Text>
              <Text
                className="mt-1 font-noto-bold text-20 leading-7"
                numberOfLines={1}
                style={{
                  color: paper.ink,
                  opacity: 0.92,
                  mixBlendMode: 'multiply',
                  textShadowColor: 'rgba(255, 255, 255, 0.45)',
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 0,
                }}
              >
                {headline}
              </Text>
              {detail ? (
                <Text className="mt-0.5 font-noto text-12" numberOfLines={1} style={{ color: paper.ink, opacity: 0.75 }}>
                  {detail}
                </Text>
              ) : null}
            </View>

            {/* 3D 아이콘 + 뒤의 둥근 빛 */}
            <View className="h-[84px] w-[84px] items-center justify-center">
              <View
                pointerEvents="none"
                className="absolute h-[100px] w-[100px]"
                style={{ backgroundImage: 'radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 70%)' }}
              />
              <Emoji name={book.emoji} size={64} />
            </View>
          </View>
        </View>
      )}

      {/* 작성 탭: 노트 색 연한 바탕 + 아이콘 + 글씨 (테두리 없이) */}
      {action && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={action.onPress}
          className="mt-3 h-[50px] flex-row items-center justify-center gap-2 rounded-2xl active:opacity-75"
          style={{ backgroundColor: WRITE_TAB_BG[bookId] }}
        >
          {action.icon === 'pencil' ? <Emoji name="pencil" size={20} /> : <Ionicons name="add" size={20} color={paper.ink} />}
          <Text className="font-noto-bold text-15" style={{ color: paper.ink }}>
            {action.label}
          </Text>
        </Pressable>
      )}
    </>
  );
}
