import { View } from 'react-native';

import { cn } from '@/lib/utils';

interface PageDotsProps {
  count: number;
  activeIndex: number;
}

/** 온보딩 페이지 점: 활성은 18×6 알약, 비활성은 6×6 원 */
export default function PageDots({ count, activeIndex }: PageDotsProps) {
  return (
    <View
      className="h-6 flex-row items-center justify-center gap-1.5"
      accessibilityRole="adjustable"
      accessibilityLabel={`${count}쪽 중 ${activeIndex + 1}쪽`}
    >
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          className={cn('h-1.5 rounded-full', index === activeIndex ? 'w-[18px] bg-primary' : 'w-1.5 bg-dot-off')}
        />
      ))}
    </View>
  );
}
