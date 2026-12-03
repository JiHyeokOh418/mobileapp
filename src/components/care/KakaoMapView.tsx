import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import type { NearbyHospital } from '@/apis/map.api';
import type { Coordinate } from '@/hooks/useNearbyHospitals';
import { colors } from '@/theme';

/** 카카오 JavaScript 키 (mobileapp/.env). 없으면 지도 대신 안내 문구 */
const KAKAO_JS_KEY = process.env.EXPO_PUBLIC_KAKAO_JS_KEY ?? '';

/**
 * WebView 페이지 주소. 카카오 디벨로퍼스 > 플랫폼 > Web 사이트 도메인에 같은 값(포트 포함)을 등록해야 지도가 뜬다.
 * - 카카오에 보내는 출처(Referer) 이름으로만 쓰이고, 실제로 이 주소에 접속하지는 않는다. (Metro 8081 과 무관)
 */
const MAP_BASE_URL = 'http://localhost:8081';

/** 이 시간 안에 지도가 준비되지 않으면 실패로 본다 (키·도메인 오류는 SDK 가 아무 신호를 주지 않을 때가 있다) */
const MAP_LOAD_TIMEOUT_MS = 10_000;

/** 지도 확대 수준 (숫자가 작을수록 확대, 3 ≈ 반경 수백 m) */
const MAP_LEVEL = 4;

const MAP_ERROR_MESSAGE = '지도를 불러오지 못했어요';

interface KakaoMapViewProps {
  /** 지도 중심. 새 객체를 넘기면(같은 좌표여도) 그 위치로 다시 이동한다 */
  center: Coordinate;
  /** 내 위치 (파란 점). 위치 권한이 없으면 null */
  myLocation: Coordinate | null;
  hospitals: NearbyHospital[];
  selectedId: string | null;
  onSelectHospital: (placeId: string) => void;
  onReady?: () => void;
}

/** 지도 → 앱 메시지 (window.ReactNativeWebView.postMessage) */
type MapMessage = { type: 'ready' } | { type: 'error' } | { type: 'select'; placeId: string };

/** 지도에 넘기는 마커 정보 (필요한 값만) */
interface MapMarker {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

/**
 * 카카오 지도 페이지. 앱이 바꾸는 값은 window.setCenter / window.setMarkers 로 넣는다 (페이지를 다시 로드하지 않는다).
 * - 병원 마커: 파란 물방울 핀 + 흰 십자. 선택된 마커는 크게 + 위에 이름 말풍선
 * - 내 위치: 파란 점 + 연한 원
 */
function buildMapHtml(center: Coordinate) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<style>
  html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; }
  .pin { position: relative; cursor: pointer; }
  .pin svg { display: block; filter: drop-shadow(0 2px 3px rgba(27, 31, 42, 0.25)); }
  .label {
    position: absolute; bottom: 100%; left: 50%; transform: translate(-50%, -6px);
    padding: 5px 10px; border-radius: 8px; white-space: nowrap;
    background: ${colors.surface}; color: ${colors.ink}; border: 1px solid ${colors.line};
    font: 700 12px sans-serif; box-shadow: 0 2px 6px rgba(27, 31, 42, 0.12);
  }
  .me { position: relative; width: 44px; height: 44px; }
  .me-halo { position: absolute; inset: 0; border-radius: 50%; background: ${colors.primary}; opacity: 0.18; }
  .me-dot {
    position: absolute; left: 13px; top: 13px; width: 18px; height: 18px; border-radius: 50%;
    background: ${colors.primary}; border: 3px solid ${colors.surface}; box-sizing: border-box;
  }
</style>
</head>
<body>
<div id="map"></div>
<script>
  function post(message) { window.ReactNativeWebView.postMessage(JSON.stringify(message)); }

  var map = null;
  var markers = [];
  var meOverlay = null;

  // 물방울 핀 + 흰 십자 (선택되면 크게)
  function pinSvg(size) {
    return '<svg width="' + size + '" height="' + Math.round(size * 1.25) + '" viewBox="0 0 32 40">' +
      '<path d="M16 0C7.2 0 0 7.1 0 15.9 0 27.4 16 40 16 40s16-12.6 16-24.1C32 7.1 24.8 0 16 0z" fill="${colors.primary}"/>' +
      '<path d="M14 9h4v5h5v4h-5v5h-4v-5H9v-4h5z" fill="${colors.surface}"/></svg>';
  }

  window.setMarkers = function (items, selectedId) {
    if (!map) return;
    markers.forEach(function (overlay) { overlay.setMap(null); });
    markers = items.map(function (item) {
      var selected = item.id === selectedId;
      var el = document.createElement('div');
      el.className = 'pin';
      el.innerHTML = (selected ? '<div class="label"></div>' : '') + pinSvg(selected ? 44 : 30);
      if (selected) el.firstChild.textContent = item.name;
      el.addEventListener('click', function () { post({ type: 'select', placeId: item.id }); });
      var overlay = new kakao.maps.CustomOverlay({
        position: new kakao.maps.LatLng(item.lat, item.lng),
        content: el,
        yAnchor: 1,
        zIndex: selected ? 3 : 2,
        clickable: true
      });
      overlay.setMap(map);
      return overlay;
    });
  };

  window.setMyLocation = function (lat, lng) {
    if (!map) return;
    if (meOverlay) meOverlay.setMap(null);
    meOverlay = null;
    if (lat === null) return;
    meOverlay = new kakao.maps.CustomOverlay({
      position: new kakao.maps.LatLng(lat, lng),
      content: '<div class="me"><div class="me-halo"></div><div class="me-dot"></div></div>',
      zIndex: 1
    });
    meOverlay.setMap(map);
  };

  window.setCenter = function (lat, lng) {
    if (map) map.panTo(new kakao.maps.LatLng(lat, lng));
  };

  function onSdkLoaded() {
    kakao.maps.load(function () {
      map = new kakao.maps.Map(document.getElementById('map'), {
        center: new kakao.maps.LatLng(${center.latitude}, ${center.longitude}),
        level: ${MAP_LEVEL}
      });
      post({ type: 'ready' });
    });
  }
</script>
<script
  src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(KAKAO_JS_KEY)}&autoload=false"
  onload="onSdkLoaded()"
  onerror="post({ type: 'error' })"
></script>
</body>
</html>`;
}

/** 지도에 실행할 스크립트 (injectJavaScript 는 마지막 값이 true 여야 경고가 없다) */
const script = (body: string) => `${body}; true;`;

/** 화면-23 지도 영역: 카카오 지도(WebView) + 병원 마커 + 내 위치 */
export default function KakaoMapView({
  center,
  myLocation,
  hospitals,
  selectedId,
  onSelectHospital,
  onReady,
}: KakaoMapViewProps) {
  // react-native-webview 14 타입은 기본 제네릭(P = undefined) 때문에 props 가 never 가 된다 → object 로 지정
  const webViewRef = useRef<WebView<object>>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(KAKAO_JS_KEY ? 'loading' : 'error');
  const isReady = status === 'ready';

  // HTML 은 처음 한 번만 만든다 (이후 중심 이동은 setCenter 로) → center 가 바뀌어도 WebView 를 다시 로드하지 않는다
  const [initialCenter] = useState(center);
  const html = useMemo(() => buildMapHtml(initialCenter), [initialCenter]);

  // 일정 시간 안에 준비되지 않으면 실패 안내
  useEffect(() => {
    if (status !== 'loading') return;
    const timer = setTimeout(() => setStatus('error'), MAP_LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [status]);

  // 앱 → 지도: 중심 이동 (center 객체가 바뀔 때마다. 현재 위치 버튼은 같은 좌표라도 새 객체를 넘긴다)
  useEffect(() => {
    if (!isReady) return;
    webViewRef.current?.injectJavaScript(script(`window.setCenter(${center.latitude}, ${center.longitude})`));
  }, [isReady, center]);

  // 앱 → 지도: 내 위치
  useEffect(() => {
    if (!isReady) return;
    const args = myLocation ? `${myLocation.latitude}, ${myLocation.longitude}` : 'null, null';
    webViewRef.current?.injectJavaScript(script(`window.setMyLocation(${args})`));
  }, [isReady, myLocation]);

  // 앱 → 지도: 병원 마커 다시 그리기
  useEffect(() => {
    if (!isReady) return;
    const markers: MapMarker[] = hospitals.map((hospital) => ({
      id: hospital.placeId,
      name: hospital.name,
      lat: hospital.latitude,
      lng: hospital.longitude,
    }));
    webViewRef.current?.injectJavaScript(
      script(`window.setMarkers(${JSON.stringify(markers)}, ${JSON.stringify(selectedId)})`),
    );
  }, [isReady, hospitals, selectedId]);

  // 지도 → 앱
  const handleMessage = (event: WebViewMessageEvent) => {
    let message: MapMessage;
    try {
      message = JSON.parse(event.nativeEvent.data) as MapMessage;
    } catch {
      return;
    }

    if (message.type === 'ready') {
      setStatus('ready');
      onReady?.();
    } else if (message.type === 'error') {
      setStatus('error');
    } else if (message.type === 'select') {
      onSelectHospital(message.placeId);
    }
  };

  if (!KAKAO_JS_KEY) {
    return (
      <View className="flex-1 items-center justify-center bg-placeholder">
        <Text className="font-noto text-14 text-ink-sub">{MAP_ERROR_MESSAGE}</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-placeholder">
      <WebView<object>
        ref={webViewRef}
        source={{ html, baseUrl: MAP_BASE_URL }}
        originWhitelist={['*']}
        onMessage={handleMessage}
        onError={() => setStatus('error')}
        javaScriptEnabled
        domStorageEnabled
        // 지도 드래그가 WebView 스크롤로 먹히지 않게
        scrollEnabled={false}
        overScrollMode="never"
        // WebView 는 NativeWind className 을 받지 않는 외부 컴포넌트라 style 로 지정
        style={{ flex: 1 }}
      />
      {status !== 'ready' && (
        <View className="absolute inset-0 items-center justify-center bg-placeholder">
          {status === 'loading' ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <Text className="font-noto text-14 text-ink-sub">{MAP_ERROR_MESSAGE}</Text>
          )}
        </View>
      )}
    </View>
  );
}
