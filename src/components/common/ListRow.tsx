import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** 40×40 둥근 사각 아이콘 자리 (연한 파랑 + 파란 선 아이콘) */
export function IconTile({ icon }: { icon: IconName }) {
  return (
    <View className="h-10 w-10 items-center justify-center rounded-item bg-selected">
      <Ionicons name={icon} size={22} color={colors.primary} />
    </View>
  );
}

/** 오른쪽 알약 버튼 (흰 바탕 + 파란 테두리, 예: "기록하기") */
export function PillAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-8 items-center justify-center rounded-full border border-primary bg-surface px-3.5 active:opacity-70"
    >
      <Text className="font-noto-medium text-13 text-primary">{label}</Text>
    </Pressable>
  );
}

/** 회색 작은 태그 (예: "중간 종료") */
export function GrayTag({ label }: { label: string }) {
  return (
    <View className="rounded-full bg-today px-2 py-0.5">
      <Text className="font-noto text-11 text-ink-sub">{label}</Text>
    </View>
  );
}

interface ListRowProps {
  icon: IconName;
  title: string;
  /** 제목 옆 작은 요소 (태그 등) */
  titleSuffix?: ReactNode;
  subtitle?: string;
  /** 오른쪽 요소. 없고 onPress 가 있으면 › */
  right?: ReactNode;
  onPress?: () => void;
  className?: string;
}

/** 리스트 한 줄 (TodayCare 기준): 아이콘 타일 + 제목/보조 줄 + 오른쪽 하나 */
export default function ListRow({ icon, title, titleSuffix, subtitle, right, onPress, className }: ListRowProps) {
  const content = (
    <>
      <IconTile icon={icon} />
      <View className="flex-1">
        <View className="flex-row items-center gap-1.5">
          <Text className="shrink font-noto-medium text-15 text-ink" numberOfLines={1}>
            {title}
          </Text>
          {titleSuffix}
        </View>
        {subtitle ? (
          <Text className="mt-0.5 font-noto text-12 text-ink-muted" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={20} color={colors.chevron} /> : null)}
    </>
  );
  const rowClass = cn('min-h-[64px] flex-row items-center gap-3 px-4 py-3', className);

  if (!onPress) return <View className={rowClass}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      onPress={onPress}
      className={cn(rowClass, 'active:opacity-70')}
    >
      {content}
    </Pressable>
  );
}

/** 섹션 머리: 제목(17 Bold) + 보조 설명 + 오른쪽 요소 */
export function SectionHeader({ title, caption, right }: { title: string; caption?: string; right?: ReactNode }) {
  return (
    <View className="flex-row items-end justify-between">
      <View>
        <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
          {title}
        </Text>
        {caption ? <Text className="mt-0.5 font-noto text-12 text-ink-muted">{caption}</Text> : null}
      </View>
      {right}
    </View>
  );
}

/** 흰 카드 (테두리만, 그림자 없음) */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <View className={cn('rounded-card border border-line bg-surface', className)}>{children}</View>;
}
