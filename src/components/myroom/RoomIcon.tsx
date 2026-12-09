import { useId, type ReactElement } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

/**
 * 마이룸 스티커 아이콘 (viewBox 64, 흰 스티커 테두리 + 갈색 외곽선 + 부드러운 음영).
 * 이미지 파일이 아니라 코드로 그려서 크기를 바꿔도 깨지지 않는다.
 * 그림 안의 색은 일러스트 고유색이라 토큰으로 빼지 않고 여기 둔다.
 * 그라데이션 id 는 아이콘마다 겹치지 않게 useId 로 앞머리(u)를 붙인다.
 */
export type RoomIconName = 'cookie' | 'bubbles' | 'ball' | 'backpack' | 'coin' | 'medal' | 'sprout' | 'shop' | 'book';

const ICONS: Record<RoomIconName, (u: string) => ReactElement> = {
  cookie: (u) => (
    <>
      <Defs>
        <RadialGradient id={`${u}ck1`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#F2D2AE" />
          <Stop offset="0.55" stopColor="#E8AE6C" />
          <Stop offset="1" stopColor="#DF9037" />
        </RadialGradient>
      </Defs>
      <G stroke="#fff" strokeWidth={6} strokeLinejoin="round" fill="#fff">
        <Path d="M38.16 15.32A20 20 0 1 0 49.21 25.72A9 9 0 0 1 38.16 15.32Z" />
      </G>
      <Path d="M38.16 15.32A20 20 0 1 0 49.21 25.72A9 9 0 0 1 38.16 15.32Z" fill={`url(#${u}ck1)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Ellipse cx={22} cy={28} rx={3} ry={2.4} fill="#6B3A1E" transform="rotate(20 22 28)" />
      <Ellipse cx={21.2} cy={27.2} rx={1} ry={0.7} fill="#A8683E" />
      <Ellipse cx={33} cy={45} rx={3} ry={2.4} fill="#6B3A1E" transform="rotate(-10 33 45)" />
      <Ellipse cx={32.2} cy={44.2} rx={1} ry={0.7} fill="#A8683E" />
      <Ellipse cx={20} cy={42} rx={3} ry={2.4} fill="#6B3A1E" transform="rotate(30 20 42)" />
      <Ellipse cx={19.2} cy={41.2} rx={1} ry={0.7} fill="#A8683E" />
      <Ellipse cx={37} cy={31} rx={3} ry={2.4} fill="#6B3A1E" transform="rotate(0 37 31)" />
      <Ellipse cx={36.2} cy={30.2} rx={1} ry={0.7} fill="#A8683E" />
      <Ellipse cx={28} cy={36} rx={3} ry={2.4} fill="#6B3A1E" transform="rotate(-30 28 36)" />
      <Ellipse cx={27.2} cy={35.2} rx={1} ry={0.7} fill="#A8683E" />
      <Ellipse cx={24} cy={22} rx={6} ry={3} fill="#fff" opacity={0.75} transform="rotate(-25 24 22)" />
    </>
  ),
  bubbles: (u) => (
    <>
      <Defs>
        <RadialGradient id={`${u}bb1`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#CFE9FA" />
          <Stop offset="0.55" stopColor="#A9D8F6" />
          <Stop offset="1" stopColor="#65B9EE" />
        </RadialGradient>
        <RadialGradient id={`${u}bb2`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#F8DAE9" />
          <Stop offset="0.55" stopColor="#F4BCD8" />
          <Stop offset="1" stopColor="#E979B1" />
        </RadialGradient>
        <RadialGradient id={`${u}bb3`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#DFF3D7" />
          <Stop offset="0.55" stopColor="#C6EBB8" />
          <Stop offset="1" stopColor="#96DA7D" />
        </RadialGradient>
        <RadialGradient id={`${u}bb4`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#FAECC8" />
          <Stop offset="0.55" stopColor="#F7DE9C" />
          <Stop offset="1" stopColor="#F1C758" />
        </RadialGradient>
      </Defs>
      <G stroke="#fff" strokeWidth={6} strokeLinejoin="round" fill="#fff">
        <Circle cx={38} cy={29} r={15} />
        <Circle cx={18} cy={43} r={9} />
        <Circle cx={19} cy={19} r={6} />
        <Circle cx={46} cy={50} r={5} />
      </G>
      <Circle cx={38} cy={29} r={15} fill={`url(#${u}bb1)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Ellipse cx={32.75} cy={23.0} rx={4.8} ry={2.6999999999999997} fill="#fff" opacity={0.75} transform="rotate(-25 32.75 23.0)" />
      <Circle cx={18} cy={43} r={9} fill={`url(#${u}bb2)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Ellipse cx={14.85} cy={39.4} rx={2.88} ry={1.6199999999999999} fill="#fff" opacity={0.75} transform="rotate(-25 14.85 39.4)" />
      <Circle cx={19} cy={19} r={6} fill={`url(#${u}bb3)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Ellipse cx={16.9} cy={16.6} rx={1.92} ry={1.08} fill="#fff" opacity={0.75} transform="rotate(-25 16.9 16.6)" />
      <Circle cx={46} cy={50} r={5} fill={`url(#${u}bb4)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Ellipse cx={44.25} cy={48.0} rx={1.6} ry={0.8999999999999999} fill="#fff" opacity={0.75} transform="rotate(-25 44.25 48.0)" />
    </>
  ),
  ball: (u) => (
    <>
      <Defs>
        <RadialGradient id={`${u}bl1`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#F8FAFC" />
          <Stop offset="0.55" stopColor="#F4F6FA" />
          <Stop offset="1" stopColor="#B6C3DE" />
        </RadialGradient>
      </Defs>
      <G stroke="#fff" strokeWidth={6} strokeLinejoin="round" fill="#fff">
        <Circle cx={32} cy={33} r={21} />
      </G>
      <Circle cx={32} cy={33} r={21} fill={`url(#${u}bl1)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Polygon points="32.0,26.0 38.7,30.8 36.1,38.7 27.9,38.7 25.3,30.8" fill="#5B7FD9" stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Polygon points="38.2,24.5 36.4,18.9 41.1,15.5 45.9,18.9 44.0,24.5" fill="#5B7FD9" stroke="#6E4322" strokeWidth={1.6} strokeLinejoin="round" />
      <Polygon points="42.0,36.2 46.7,32.8 51.5,36.2 49.7,41.8 43.8,41.8" fill="#5B7FD9" stroke="#6E4322" strokeWidth={1.6} strokeLinejoin="round" />
      <Polygon points="32.0,43.5 36.8,47.0 34.9,52.5 29.1,52.5 27.2,47.0" fill="#5B7FD9" stroke="#6E4322" strokeWidth={1.6} strokeLinejoin="round" />
      <Polygon points="22.0,36.2 20.2,41.8 14.3,41.8 12.5,36.2 17.3,32.8" fill="#5B7FD9" stroke="#6E4322" strokeWidth={1.6} strokeLinejoin="round" />
      <Polygon points="25.8,24.5 20.0,24.5 18.1,18.9 22.9,15.5 27.6,18.9" fill="#5B7FD9" stroke="#6E4322" strokeWidth={1.6} strokeLinejoin="round" />
      <Circle cx={32} cy={33} r={21} fill="none" stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Ellipse cx={24} cy={22} rx={6} ry={3.4} fill="#fff" opacity={0.75} transform="rotate(-25 24 22)" />
    </>
  ),
  backpack: (u) => (
    <>
      <Defs>
        <LinearGradient id={`${u}bp1`} x1={0} y1={0} x2={0} y2={1}>
          <Stop offset="0" stopColor="#F7BECF" />
          <Stop offset="0.5" stopColor="#F28AA8" />
          <Stop offset="1" stopColor="#EB4C7A" />
        </LinearGradient>
        <LinearGradient id={`${u}bp2`} x1={0} y1={0} x2={0} y2={1}>
          <Stop offset="0" stopColor="#F0AEC1" />
          <Stop offset="0.5" stopColor="#E46C90" />
          <Stop offset="1" stopColor="#DA3869" />
        </LinearGradient>
      </Defs>
      <G stroke="#fff" strokeWidth={6} strokeLinejoin="round" fill="#fff">
        <Rect x={15} y={16} width={34} height={38} rx={11} />
        <Path d="M24 14a8 8 0 0 1 16 0" />
      </G>
      <Path d="M24 14a8 8 0 0 1 16 0" fill="none" stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Rect x={15} y={16} width={34} height={38} rx={11} fill={`url(#${u}bp1)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Rect x={21} y={36} width={22} height={13} rx={5} fill={`url(#${u}bp2)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M21 41h22" stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Rect x={29} y={38} width={6} height={5} rx={1.5} fill="#F7D36B" stroke="#6E4322" strokeWidth={1.6} />
      <Ellipse cx={23} cy={23} rx={5} ry={2.6} fill="#fff" opacity={0.75} transform="rotate(-25 23 23)" />
    </>
  ),
  coin: (u) => (
    <>
      <Defs>
        <RadialGradient id={`${u}cn1`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#F9D88F" />
          <Stop offset="0.55" stopColor="#F5B935" />
          <Stop offset="1" stopColor="#E8A30B" />
        </RadialGradient>
        <RadialGradient id={`${u}cn2`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#FFE7A5" />
          <Stop offset="0.55" stopColor="#FFD45C" />
          <Stop offset="1" stopColor="#FFC31D" />
        </RadialGradient>
      </Defs>
      <G stroke="#fff" strokeWidth={6} strokeLinejoin="round" fill="#fff">
        <Circle cx={32} cy={32} r={22} />
      </G>
      <Circle cx={32} cy={32} r={22} fill={`url(#${u}cn1)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={32} cy={32} r={16} fill={`url(#${u}cn2)`} stroke="#C98A1A" strokeWidth={2} />
      <Path d="M27.5 22.5h6.5a5.5 5.5 0 0 1 0 11h-2.5v7.5h-4Zm4 3.6v3.8h2.4a1.9 1.9 0 0 0 0-3.8Z" fill="#C98A1A" />
      <Ellipse cx={23} cy={21} rx={6} ry={3} fill="#fff" opacity={0.75} transform="rotate(-25 23 21)" />
    </>
  ),
  medal: (u) => (
    <>
      <Defs>
        <RadialGradient id={`${u}md1`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#BFE5AD" />
          <Stop offset="0.55" stopColor="#8BD06A" />
          <Stop offset="1" stopColor="#69C23F" />
        </RadialGradient>
        <RadialGradient id={`${u}md2`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#FEEDB0" />
          <Stop offset="0.55" stopColor="#FFE070" />
          <Stop offset="1" stopColor="#FFD12D" />
        </RadialGradient>
      </Defs>
      <G stroke="#fff" strokeWidth={6} strokeLinejoin="round" fill="#fff">
        <Circle cx={32} cy={30} r={20} />
        <Path d="M22 40 17 58l8-4 4 7 5-17Z" />
        <Path d="M42 40l5 18-8-4-4 7-5-17Z" />
      </G>
      <Path d="M22 40 17 58l8-4 4 7 5-17Z" fill="#6FA8EE" stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M42 40l5 18-8-4-4 7-5-17Z" fill="#6FA8EE" stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={32} cy={30} r={20} fill={`url(#${u}md1)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Polygon points="32.0,15.0 36.1,24.3 46.3,25.4 38.7,32.2 40.8,42.1 32.0,37.0 23.2,42.1 25.3,32.2 17.7,25.4 27.9,24.3" fill={`url(#${u}md2)`} stroke="#6E4322" strokeWidth={2} strokeLinejoin="round" />
      <Ellipse cx={24} cy={20} rx={5} ry={2.6} fill="#fff" opacity={0.75} transform="rotate(-25 24 20)" />
    </>
  ),
  sprout: (u) => (
    <>
      <Defs>
        <RadialGradient id={`${u}sp1`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#C0E8A7" />
          <Stop offset="0.55" stopColor="#8ED65F" />
          <Stop offset="1" stopColor="#6EC933" />
        </RadialGradient>
        <RadialGradient id={`${u}sp2`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#B6E09E" />
          <Stop offset="0.55" stopColor="#7CC84F" />
          <Stop offset="1" stopColor="#63AE36" />
        </RadialGradient>
        <RadialGradient id={`${u}sp3`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#D4B59A" />
          <Stop offset="0.55" stopColor="#B07A4A" />
          <Stop offset="1" stopColor="#90643C" />
        </RadialGradient>
      </Defs>
      <G stroke="#fff" strokeWidth={6} strokeLinejoin="round" fill="#fff">
        <Path d="M32 28C26 16 13 16 11 22c3 9 15 10 21 6Z" />
        <Path d="M32 26c5-11 18-12 21-6-2 9-14 11-21 6Z" />
        <Path d="M14 52c2-9 10-13 18-13s16 4 18 13Z" />
      </G>
      <Path d="M32 40V26" fill="none" stroke="#6E4322" strokeWidth={3.4} strokeLinecap="round" />
      <Path d="M32 40V26" fill="none" stroke="#7CC84F" strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M32 28C26 16 13 16 11 22c3 9 15 10 21 6Z" fill={`url(#${u}sp1)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M32 26c5-11 18-12 21-6-2 9-14 11-21 6Z" fill={`url(#${u}sp2)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M14 52c2-9 10-13 18-13s16 4 18 13Z" fill={`url(#${u}sp3)`} stroke="#6E4322" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" />
      <Ellipse cx={18} cy={20} rx={4} ry={2} fill="#fff" opacity={0.75} transform="rotate(-25 18 20)" />
      <Ellipse cx={44} cy={18} rx={4} ry={2} fill="#fff" opacity={0.75} transform="rotate(-25 44 18)" />
    </>
  ),
  shop: (u) => (
    <>
      <G stroke="#fff" strokeWidth={7} strokeLinejoin="round" fill="#fff">
        <Rect x={14} y={27} width={36} height={27} rx={3} fill="#F6DCA6" />
        <Rect x={12} y={9} width={40} height={5} rx={2.5} fill="#E8B866" />
        <Path d="M12 13h40a2 2 0 0 1 2 2v9H10v-9a2 2 0 0 1 2-2Z" />
        <Path d="M10.0 24a4.4 4.4 0 0 0 8.8 0Z" fill="#93C8EC" />
        <Path d="M18.8 24a4.4 4.4 0 0 0 8.8 0Z" fill="#FCEFC7" />
        <Path d="M27.6 24a4.4 4.4 0 0 0 8.8 0Z" fill="#93C8EC" />
        <Path d="M36.400000000000006 24a4.4 4.4 0 0 0 8.8 0Z" fill="#FCEFC7" />
        <Path d="M45.2 24a4.4 4.4 0 0 0 8.8 0Z" fill="#93C8EC" />
      </G>
      <Rect x={14} y={27} width={36} height={27} rx={3} fill="#F6DCA6" />
      <Path d="M27 54V40a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14Z" fill="#93C8EC" />
      <Rect x={40} y={35} width={6} height={6} rx={1.5} fill="#93C8EC" />
      <Rect x={18} y={35} width={6} height={6} rx={1.5} fill="#93C8EC" />
      <Rect x={10.0} y={13} width={8.8} height={11} fill="#93C8EC" stroke="none" />
      <Rect x={18.8} y={13} width={8.8} height={11} fill="#FCEFC7" stroke="none" />
      <Rect x={27.6} y={13} width={8.8} height={11} fill="#93C8EC" stroke="none" />
      <Rect x={36.400000000000006} y={13} width={8.8} height={11} fill="#FCEFC7" stroke="none" />
      <Rect x={45.2} y={13} width={8.8} height={11} fill="#93C8EC" stroke="none" />
      <Path d="M10.0 24a4.4 4.4 0 0 0 8.8 0Z" fill="#93C8EC" />
      <Path d="M18.8 24a4.4 4.4 0 0 0 8.8 0Z" fill="#FCEFC7" />
      <Path d="M27.6 24a4.4 4.4 0 0 0 8.8 0Z" fill="#93C8EC" />
      <Path d="M36.400000000000006 24a4.4 4.4 0 0 0 8.8 0Z" fill="#FCEFC7" />
      <Path d="M45.2 24a4.4 4.4 0 0 0 8.8 0Z" fill="#93C8EC" />
      <Rect x={12} y={9} width={40} height={5} rx={2.5} fill="#E8B866" />
      <G fill="none" stroke="#5B3A2C" strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
        <Rect x={14} y={27} width={36} height={27} rx={3} />
        <Path d="M27 54V40a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14Z" />
        <Rect x={40} y={35} width={6} height={6} rx={1.5} />
        <Rect x={18} y={35} width={6} height={6} rx={1.5} />
        <Path d="M12 13h40a2 2 0 0 1 2 2v9H10v-9a2 2 0 0 1 2-2Z" fill="none" />
        <Path d="M10.0 24a4.4 4.4 0 0 0 8.8 0Z" />
        <Path d="M18.8 24a4.4 4.4 0 0 0 8.8 0Z" />
        <Path d="M27.6 24a4.4 4.4 0 0 0 8.8 0Z" />
        <Path d="M36.400000000000006 24a4.4 4.4 0 0 0 8.8 0Z" />
        <Path d="M45.2 24a4.4 4.4 0 0 0 8.8 0Z" />
        <Rect x={12} y={9} width={40} height={5} rx={2.5} />
      </G>
    </>
  ),
  book: (u) => (
    <>
      <G stroke="#fff" strokeWidth={7} strokeLinejoin="round" fill="#fff">
        <Rect x={17} y={9} width={34} height={46} rx={5} />
        <Path d="M21 49h30v4a3 3 0 0 1-3 3H24a3 3 0 0 1-3-3Z" />
        <Circle cx={17} cy={20} r={3.6} />
        <Circle cx={17} cy={31} r={3.6} />
        <Circle cx={17} cy={42} r={3.6} />
      </G>
      <Rect x={17} y={9} width={34} height={46} rx={5} fill="#E97FA2" />
      <Rect x={17} y={9} width={7} height={46} rx={3} fill="#D8668B" />
      <Path d="M21 49h30v4a3 3 0 0 1-3 3H24a3 3 0 0 1-3-3Z" fill="#FFF1DE" />
      <Path d="M38 9h8v17l-4-3.5-4 3.5Z" fill="#F4C96E" />
      <Circle cx={17} cy={20} r={3.6} fill="#FBE7EF" />
      <Circle cx={17} cy={31} r={3.6} fill="#FBE7EF" />
      <Circle cx={17} cy={42} r={3.6} fill="#FBE7EF" />
      <G fill="none" stroke="#5B3A2C" strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
        <Rect x={17} y={9} width={34} height={46} rx={5} />
        <Path d="M24 10v38" />
        <Path d="M21 49h30v4a3 3 0 0 1-3 3H24a3 3 0 0 1-3-3Z" />
        <Path d="M38 9h8v17l-4-3.5-4 3.5Z" />
        <Circle cx={17} cy={20} r={3.6} />
        <Circle cx={17} cy={31} r={3.6} />
        <Circle cx={17} cy={42} r={3.6} />
      </G>
    </>
  ),
};

interface RoomIconProps {
  name: RoomIconName;
  size: number;
}

export default function RoomIcon({ name, size }: RoomIconProps) {
  // useId 는 ':r1:' 처럼 콜론이 들어가서 url(#...) 에 쓸 수 있게 빼 준다
  const u = useId().replace(/:/g, '');
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      {ICONS[name](u)}
    </Svg>
  );
}
