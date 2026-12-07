import * as Location from 'expo-location';

export interface MyPlace {
  latitude: number;
  longitude: number;
  /** 시·도 (예: 서울특별시) */
  sido: string;
  /** 시·군·구 (예: 송파구) */
  sigungu: string;
  /** 화면에 보여 줄 주소 한 줄 */
  address: string;
}

/**
 * 현재 위치 + 주소 (진료 요청 S6). 권한이 없거나 주소를 못 찾으면 null.
 * ponytail: 기기 지오코더 결과를 그대로 씀. 시·군·구가 비는 지역이 나오면 카카오 좌표→행정구역 API 로 바꾼다
 */
/** 위치·주소 찾기가 오래 걸리면 포기하고 '다시 찾기'를 보여 준다 */
const LOCATE_TIMEOUT_MS = 12_000;

export function getMyPlace(): Promise<MyPlace | null> {
  return Promise.race([
    findMyPlace(),
    new Promise<null>((resolve) =>
      setTimeout(() => {
        console.warn('[location] timeout');
        resolve(null);
      }, LOCATE_TIMEOUT_MS),
    ),
  ]);
}

async function findMyPlace(): Promise<MyPlace | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== Location.PermissionStatus.GRANTED) return null;
    // 마지막으로 알려진 위치가 있으면 바로 쓰고, 없을 때만 새로 잡는다
    const last = await Location.getLastKnownPositionAsync();
    const { coords } = last ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    const [geo] = await Location.reverseGeocodeAsync(coords);
    if (!geo) console.warn('[location] no address for', coords.latitude, coords.longitude);
    const sido = geo?.region ?? '';
    const sigungu = geo?.subregion || geo?.district || geo?.city || '';
    if (!sido || !sigungu) return null;
    const address = geo.formattedAddress ?? [sido, sigungu, geo.street, geo.streetNumber].filter(Boolean).join(' ');
    return {
      latitude: Number(coords.latitude.toFixed(6)),
      longitude: Number(coords.longitude.toFixed(6)),
      sido: sido.slice(0, 20),
      sigungu: sigungu.slice(0, 30),
      address: address.slice(0, 255),
    };
  } catch (error) {
    console.warn('[location] failed', error);
    return null;
  }
}
