import type { ReactNode } from 'react';
import { Image, View } from 'react-native';

import { cn } from '@/lib/utils';

const GRAIN = require('@/assets/images/home/grain.png');

/**
 * 크림 종이 카드 공통 값 (마이페이지 바로가기 칸 · 마음 도감 카드).
 * 배경(크림)보다 조금 더 하얗고 테두리·그림자를 살짝 진하게 해 구분되게 한다.
 * 그라데이션·그림자 문자열은 className 으로 줄 수 없어 style 로 넘긴다
 */
export const PAPER_BORDER = '#E4D9C4';
export const PAPER_FILL = 'linear-gradient(160deg, #FFFFFF 0%, #FCF6EC 100%)';
export const PAPER_SHADOW = '0px 6px 14px rgba(120, 90, 50, 0.11)';
/** 그림 뒤 은은한 빛 (정사각형에 깔면 둥글게 번진다) */
export const PAPER_GLOW = 'radial-gradient(circle, rgba(255, 236, 190, 0.7) 0%, rgba(255, 236, 190, 0) 70%)';
/** 아직 못 모은 칸: 베이지 점선 + 크림 바탕 + 흐린 글자 */
export const PAPER_DASH = '#DCCFB8';
export const PAPER_FAINT_TEXT = '#B8AE9C';

/**
 * 종이 결: 부모를 꽉 채우는 아주 옅은 그레인 (부모에 overflow-hidden 필요).
 * 부모에 안쪽 여백(padding)이 있으면 그림의 100% 크기가 여백만큼 작게 잡혀 오른쪽·아래가 끊겨 보여서,
 * 부모 테두리까지 꽉 차는 빈 상자를 먼저 깔고 그 안에 그림을 채운다
 */
export function PaperGrain() {
  return (
    <View pointerEvents="none" className="absolute inset-0">
      <Image source={GRAIN} resizeMode="repeat" style={{ width: '100%', height: '100%', opacity: 0.06, mixBlendMode: 'multiply' }} />
    </View>
  );
}

/** 줄 카드(기록 한 줄)용 옅은 그림자 */
export const PAPER_ROW_SHADOW = '0px 4px 10px rgba(120, 90, 50, 0.07)';

/**
 * 크림 종이 카드: 그림자(바깥 칸) + 테두리·종이 바탕·결(안쪽 칸).
 * 안쪽 칸이 모서리 밖을 잘라 내므로 그림자는 바깥 칸에 준다. 여백·배치는 innerClassName 으로
 */
export function PaperCard({
  children,
  className,
  innerClassName,
  radius = 20,
  shadow = PAPER_SHADOW,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** 모서리 (카드 20, 줄 카드 16) */
  radius?: number;
  shadow?: string;
}) {
  return (
    <View className={className} style={{ borderRadius: radius, boxShadow: shadow }}>
      <View
        className={cn('overflow-hidden border', innerClassName)}
        style={{ borderRadius: radius, borderColor: PAPER_BORDER, backgroundImage: PAPER_FILL }}
      >
        <PaperGrain />
        {children}
      </View>
    </View>
  );
}
