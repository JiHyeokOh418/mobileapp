import { Image, Text, View } from 'react-native';

import type { CollectionGoal } from '@/components/collection/collectionGoal';
import type { CollectionTab } from '@/components/collection/collectionView';
import { StickerImage } from '@/components/collection/StickerBook';
import { PAPER_BORDER, PAPER_FILL, PAPER_SHADOW, PaperGrain } from '@/components/scene/paper';
import { cn } from '@/lib/utils';

/** 책 색을 따르는 카드 색 (그림 배경 / 머리글·진행 바) */
const GOAL_TONE: Record<CollectionTab, { visualBg: string; accent: string; text: string }> = {
  flower: { visualBg: 'bg-book-flower-bg', accent: 'bg-book-flower-dark', text: 'text-book-flower-dark' },
  expression: { visualBg: 'bg-book-face-bg', accent: 'bg-book-face-dark', text: 'text-book-face-dark' },
  snack: { visualBg: 'bg-book-snack-bg', accent: 'bg-book-snack-dark', text: 'text-book-snack-dark' },
};

/**
 * 도감 메인 아래 카드: 무엇을 하면 → 무엇을 얻는지 알려 준다.
 * 꽃 = 지금 키우는 꽃(실루엣), 표정 = 오늘의 표정, 간식 = 이번 계절 아직 못 모은 간식
 */
export default function CollectionGoalCard({ tab, goal }: { tab: CollectionTab; goal: CollectionGoal }) {
  const tone = GOAL_TONE[tab];
  const description = goal.lines.map((line) => `${line.text}${line.strong ?? ''}${line.after ?? ''}`).join(' ');

  return (
    // 크림 종이 카드 (그림자는 overflow-hidden 에 잘리지 않게 바깥 상자에)
    <View
      className="rounded-card-lg"
      style={{ boxShadow: PAPER_SHADOW }}
      accessible
      accessibilityLabel={`${goal.title}. ${description}. ${goal.progressText}`}
    >
      <View
        className="flex-row items-center gap-3.5 overflow-hidden rounded-card-lg border p-4"
        style={{ borderColor: PAPER_BORDER, backgroundImage: PAPER_FILL }}
      >
        <PaperGrain />
        <View className={cn('h-24 w-[86px] items-center justify-center rounded-[18px]', tone.visualBg)}>
          {goal.visual &&
            ('sticker' in goal.visual ? (
              <StickerImage sticker={goal.visual.sticker} size={62} silhouette={goal.visual.silhouette} />
            ) : (
              <Image
                source={goal.visual.image}
                resizeMode="contain"
                tintColor={goal.visual.silhouette ? '#C3C9D4' : undefined}
                style={{ width: 56, height: 56 }}
              />
            ))}
          {goal.badge === '?' && <Text className={cn('absolute right-2 top-1.5 font-noto-bold text-16', tone.text)}>?</Text>}
          {goal.badge === '오늘' && (
            <View className={cn('absolute right-1.5 top-1.5 rounded-full px-1.5 py-px', tone.accent)}>
              <Text className="font-noto-bold text-10 text-on-primary">오늘</Text>
            </View>
          )}
        </View>

        <View className="flex-1">
          <Text className={cn('font-noto-bold text-11 tracking-[1px]', tone.text)}>{goal.eyebrow}</Text>
          <Text className="mt-0.5 font-noto-bold text-15 text-ink" numberOfLines={1}>
            {goal.title}
          </Text>
          {goal.lines.map((line, index) => (
            <Text key={index} className="font-noto text-12 text-ink-sub">
              {line.text}
              {line.strong && <Text className="font-noto-bold text-ink">{line.strong}</Text>}
              {line.after}
            </Text>
          ))}
          {goal.steps ? (
            // 단계 칸: 다다른 단계는 꽉 채우고, 다음 단계 칸은 차오른 만큼만 채운다
            <View className="mt-2">
              <View className="flex-row gap-1">
                {Array.from({ length: goal.steps.total }, (_, i) => {
                  const fill = i < goal.steps!.filled ? 1 : i === goal.steps!.filled ? goal.steps!.partial : 0;
                  return (
                    <View key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                      {/* 채운 정도는 데이터에 따라 달라지므로 style 로 전달 */}
                      <View className={cn('h-full rounded-full', tone.accent)} style={{ width: `${Math.round(fill * 100)}%` }} />
                    </View>
                  );
                })}
              </View>
              <Text className={cn('mt-1 font-noto-bold text-11', tone.text)}>{goal.progressText}</Text>
            </View>
          ) : (
            <View className="mt-2 flex-row items-center gap-1.5">
              <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                {/* 진행률은 데이터에 따라 달라지므로 style 로 전달 */}
                <View className={cn('h-full rounded-full', tone.accent)} style={{ width: `${Math.round(goal.progress * 100)}%` }} />
              </View>
              <Text className="font-noto text-11 text-ink-sub">{goal.progressText}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
