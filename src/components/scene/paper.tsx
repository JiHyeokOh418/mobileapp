import { Image } from 'react-native';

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

/** 종이 결: 부모를 꽉 채우는 아주 옅은 그레인 (부모에 overflow-hidden 필요) */
export function PaperGrain() {
  return (
    <Image
      source={GRAIN}
      resizeMode="repeat"
      style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, opacity: 0.06, mixBlendMode: 'multiply' }}
    />
  );
}
