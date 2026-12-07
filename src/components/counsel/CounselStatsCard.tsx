import { Fragment } from 'react';
import { Text, View } from 'react-native';


export interface CounselStat {
  key: string;
  value: string;
  label: string;
}

interface CounselStatsCardProps {
  stats: CounselStat[];
}

/** 상담 통계 카드 (높이 72, 3등분) */
export default function CounselStatsCard({ stats }: CounselStatsCardProps) {
  return (
    <View className="h-[72px] flex-row items-center rounded-card border border-line bg-surface">
      {stats.map((stat, index) => (
        <Fragment key={stat.key}>
          {index > 0 && <View className="h-9 w-px bg-divider" />}
          <View className="flex-1 items-center" accessible accessibilityLabel={`${stat.label} ${stat.value}`}>
            <Text className="font-noto-bold text-18 text-accent-blue">{stat.value}</Text>
            <Text className="font-noto text-12 text-ink-sub">{stat.label}</Text>
          </View>
        </Fragment>
      ))}
    </View>
  );
}
