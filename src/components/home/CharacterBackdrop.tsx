import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { colors } from '@/theme';

/** 캔버스 크기. 중심(140, 125)이 캐릭터 중심과 겹친다 */
const W = 280;
const H = 250;
const CX = W / 2;
const CY = H / 2;

const LEAF = 'M0,-7 C6,-5 7,3 0,7 C-7,3 -6,-5 0,-7 Z';
const SPARKLE = 'M0,-8 Q1.5,-1.5 8,0 Q1.5,1.5 0,8 Q-1.5,1.5 -8,0 Q-1.5,-1.5 0,-8 Z';

interface CharacterBackdropProps {
  /** 캐릭터 상자 크기. 캔버스를 이 상자 가운데에 맞춘다 */
  width: number;
  height: number;
}

/** 홈 캐릭터 뒤 장식(원 2개·발밑 그림자·잎·별·점). 터치·스크린리더에서 제외 */
export default function CharacterBackdrop({ width, height }: CharacterBackdropProps) {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', left: (width - W) / 2, top: (height - H) / 2, width: W, height: H }}
    >
      <Svg width={W} height={H}>
        <Circle cx={CX} cy={CY} r={118} fill={colors['soft-blue']} />
        <Circle cx={CX} cy={CY} r={96} fill={colors['home-ring-inner']} />
        {/* 발밑 그림자: 캐릭터 상자 바닥 조금 위 */}
        <Ellipse cx={CX} cy={CY + height / 2 - 4} rx={59} ry={7.5} fill={colors['home-figure-shadow']} />

        <G transform="translate(32 42) rotate(-35)">
          <Path d={LEAF} fill={colors['home-leaf']} />
        </G>
        <G transform="translate(250 198) rotate(40)">
          <Path d={LEAF} fill={colors['home-leaf']} />
        </G>
        <G transform="translate(246 46)">
          <Path d={SPARKLE} fill={colors['home-sparkle']} />
        </G>
        <G transform="translate(34 194) scale(0.8)">
          <Path d={SPARKLE} fill={colors['home-sparkle']} />
        </G>

        <Circle cx={8} cy={118} r={5} fill={colors['line-soft-blue']} />
        <Circle cx={272} cy={130} r={4} fill={colors['line-soft-blue']} />
        <Circle cx={72} cy={240} r={3.5} fill={colors['home-dot-pink']} />
        <Circle cx={210} cy={238} r={3} fill={colors['home-dot-pink']} />
      </Svg>
    </View>
  );
}
