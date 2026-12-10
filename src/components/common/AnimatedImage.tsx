import { Image } from 'expo-image';
import { cssInterop } from 'nativewind';

/**
 * 움직이는 그림(애니메이션 WebP) 용 이미지.
 * react-native Image 는 Android 에서 움직이지 않을 수 있어 expo-image 를 쓴다.
 */
// expo-image 는 NativeWind 기본 지원 대상이 아니라 className → style 연결을 등록한다
cssInterop(Image, { className: 'style' });

export default Image;
