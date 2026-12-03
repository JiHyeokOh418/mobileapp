/**
 * 카카오맵 API (백엔드 /maps: 카카오 로컬 API 프록시).
 * EXPO_PUBLIC_USE_MOCK_API 가 'false' 가 아니면 mock(src/mocks/hospital.ts)을 쓴다.
 * - GET /maps/hospitals/nearby 는 위치정보 동의가 없으면 403 CONSENT_REQUIRED (client.ts 는 그대로 던지므로 화면이 처리한다)
 * - 카카오 호출 실패는 502·503·504
 */
import { apiRequest } from '@/apis/client';
import { mockMapApi } from '@/mocks/hospital';

/** 주변 병원 검색 기본값: 정신건강의학과, 반경 3km */
export const DEFAULT_HOSPITAL_KEYWORD = '정신건강의학과';
export const DEFAULT_HOSPITAL_RADIUS = 3000;

export interface NearbyHospitalsRequest {
  latitude: number;
  longitude: number;
  /** 반경 (m, 최대 20000) */
  radius?: number;
  keyword?: string;
}

/** PlaceDTO (latitude·longitude 는 백엔드 Decimal 이라 JSON 에서 문자열로 올 수 있다) */
export interface Place {
  placeId: string;
  name: string;
  categoryName?: string | null;
  categoryGroupCode?: string | null;
  phone?: string | null;
  address?: string | null;
  roadAddress?: string | null;
  latitude: number | string;
  longitude: number | string;
  /** 기준 좌표에서의 거리 (m) */
  distanceM?: number | null;
  /** 카카오맵 상세 페이지 URL */
  placeUrl?: string | null;
}

/** PlaceSearchResponseDTO */
export interface PlaceSearchResponse {
  totalCount: number;
  pageableCount: number;
  isEnd: boolean;
  places: Place[];
}

/**
 * 화면용 병원: 좌표를 숫자로 바꾼 Place + 시안에만 있는 정보.
 * TODO: isOpenNow·doctorName·doctorTitle·todayHours 는 백엔드 데이터가 없어서 지금은 mock 에만 있다.
 */
export interface NearbyHospital extends Omit<Place, 'latitude' | 'longitude'> {
  latitude: number;
  longitude: number;
  /** 지금 진료 중 */
  isOpenNow?: boolean;
  /** 원장 이름 (예: 이하늘 원장) */
  doctorName?: string;
  /** 원장 소개 (예: 정신건강의학과 전문의) */
  doctorTitle?: string;
  /** 오늘 진료 시간 (예: 09:00 – 18:00) */
  todayHours?: string;
}

export interface NearbyHospitalList extends Omit<PlaceSearchResponse, 'places'> {
  /** 가까운 순 */
  places: NearbyHospital[];
}

export interface MapApi {
  getNearbyHospitals: (request: NearbyHospitalsRequest) => Promise<NearbyHospitalList>;
}

/** Place → 화면용 병원 (좌표를 숫자로) */
const toNearbyHospital = (place: Place): NearbyHospital => ({
  ...place,
  latitude: Number(place.latitude),
  longitude: Number(place.longitude),
});

const realMapApi: MapApi = {
  getNearbyHospitals: async ({
    latitude,
    longitude,
    radius = DEFAULT_HOSPITAL_RADIUS,
    keyword = DEFAULT_HOSPITAL_KEYWORD,
  }) => {
    const result = await apiRequest<PlaceSearchResponse>('/maps/hospitals/nearby', {
      query: { latitude, longitude, radius, keyword },
    });
    return { ...result, places: result.places.map(toNearbyHospital) };
  },
};

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';

export const mapApi: MapApi = USE_MOCK ? mockMapApi : realMapApi;
