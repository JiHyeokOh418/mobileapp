import { Image, View } from 'react-native';

/**
 * "마인드브릿지" 로고 이미지 (스플래시 로고와 같은 그림, 밝은 배경용으로 글자만 진한 색).
 * logo.png / @2x / @3x 가 있어 기기 화면 밀도에 맞는 그림이 자동으로 쓰인다
 */
const LOGO_SOURCE = require('@/assets/images/auth/logo.png');

export default function AuthLogo() {
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="마인드브릿지">
      <Image source={LOGO_SOURCE} className="h-[48px] w-[184px]" resizeMode="contain" />
    </View>
  );
}
