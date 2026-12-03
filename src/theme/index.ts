/**
 * 스타일은 NativeWind(tailwind) className 을 기본으로 사용한다.
 * 이 파일은 className 으로 줄 수 없는 JS 값(아이콘 color prop, insets 계산 등)용 토큰만 노출한다.
 * 값의 원본은 ./tokens.js (tailwind.config.js 와 공유).
 */
import tokens from './tokens';

type TokenColors = typeof tokens.colors;

export const colors: Readonly<TokenColors> = tokens.colors;
export const fontFamily = tokens.fontFamily;
export const layout = tokens.layout;
