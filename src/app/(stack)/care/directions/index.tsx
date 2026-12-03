import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, Text, View } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';

import { colors } from '@/theme';

/** 카카오맵 길찾기 링크 (https://apis.map.kakao.com/web/guide/#routeurl) */
const KAKAO_MAP_LINK_URL = 'https://map.kakao.com/link';

/** 처음 열 때 이동 수단 (카카오 화면에서 자동차·대중교통·자전거로 바꿀 수 있다) */
const DEFAULT_MODE = 'walk';

const MY_LOCATION_LABEL = '내 위치';
const LOAD_FAILED_MESSAGE = '길찾기를 불러오지 못했어요';
const RETRY_LABEL = '다시 시도';

/** 길찾기 화면 파라미터 (from 은 내 위치를 알 때만) */
type DirectionsParams = {
  name: string;
  latitude: string;
  longitude: string;
  fromLatitude?: string;
  fromLongitude?: string;
};

/** 링크의 "이름,위도,경도" (이름에 쉼표가 있으면 구분자로 읽혀서 공백으로 바꾼다) */
function routePoint(name: string, latitude: string, longitude: string) {
  return `${encodeURIComponent(name.replaceAll(',', ' '))},${latitude},${longitude}`;
}

/**
 * 카카오맵 길찾기 URL.
 * - 내 위치를 알면: /link/by/walk/내 위치,위도,경도/병원,위도,경도
 * - 모르면: /link/to/병원,위도,경도 (출발지는 카카오맵이 정한다)
 */
function buildDirectionsUrl({ name, latitude, longitude, fromLatitude, fromLongitude }: DirectionsParams) {
  const destination = routePoint(name, latitude, longitude);
  if (fromLatitude && fromLongitude) {
    const origin = routePoint(MY_LOCATION_LABEL, fromLatitude, fromLongitude);
    return `${KAKAO_MAP_LINK_URL}/by/${DEFAULT_MODE}/${origin}/${destination}`;
  }
  return `${KAKAO_MAP_LINK_URL}/to/${destination}`;
}

/** 웹 페이지(http·https)만 WebView 에서 열고, 앱 링크(kakaomap:// 등)는 해당 앱으로 넘긴다 */
function handleNavigation(request: WebViewNavigation) {
  if (/^https?:/.test(request.url)) return true;
  Linking.openURL(request.url).catch(() => {
    // 앱이 없으면 그대로 웹에 머문다
  });
  return false;
}

// 화면-23-1 길찾기 (가까운 마음 병원 → 카카오맵 길찾기 웹)
export default function Directions() {
  const params = useLocalSearchParams<DirectionsParams>();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  /** 다시 시도할 때 WebView 를 새로 만든다 */
  const [attempt, setAttempt] = useState(0);

  const url = buildDirectionsUrl(params);

  const retry = () => {
    setStatus('loading');
    setAttempt((count) => count + 1);
  };

  return (
    <View className="flex-1 bg-app">
      {/* react-native-webview 14 타입은 기본 제네릭(P = undefined) 때문에 props 가 never 가 된다 → object 로 지정 */}
      <WebView<object>
        key={attempt}
        source={{ uri: url }}
        onLoadEnd={() => setStatus((current) => (current === 'error' ? current : 'ready'))}
        onError={() => setStatus('error')}
        onShouldStartLoadWithRequest={handleNavigation}
        // 카카오 길찾기 화면의 "내 위치" 버튼 (앱 위치 권한을 쓴다)
        geolocationEnabled
        javaScriptEnabled
        domStorageEnabled
        // WebView 는 NativeWind className 을 받지 않는 외부 컴포넌트라 style 로 지정
        style={{ flex: 1 }}
      />
      {status !== 'ready' && (
        <View className="absolute inset-0 items-center justify-center gap-3 bg-app">
          {status === 'loading' ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              <Text className="font-noto text-14 text-ink-sub">{LOAD_FAILED_MESSAGE}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={retry}
                className="rounded-full bg-soft-blue px-4 py-2 active:opacity-70"
              >
                <Text className="font-noto-bold text-13 text-primary">{RETRY_LABEL}</Text>
              </Pressable>
            </>
          )}
        </View>
      )}
    </View>
  );
}
