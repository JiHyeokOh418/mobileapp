import { useQuery } from '@tanstack/react-query';

import { ApiError } from '@/apis/client';
import { DEFAULT_HOSPITAL_KEYWORD, mapApi } from '@/apis/map.api';

export interface Coordinate {
  latitude: number;
  longitude: number;
}

/** 주변 병원 조회 전체 (좌표·검색어와 상관없이 다시 불러올 때) */
export const NEARBY_HOSPITALS_QUERY_KEY = ['maps', 'hospitals', 'nearby'] as const;

/** 다시 시도해도 결과가 같은 실패(4xx: 위치정보 동의 없음 등)는 재시도하지 않는다 */
const MAX_RETRY = 2;

/**
 * 주변 마음 병원 (GET /maps/hospitals/nearby). 가까운 순.
 * 좌표가 없으면(위치 확인 전) 조회하지 않는다.
 */
export function useNearbyHospitals(coordinate: Coordinate | null, keyword = DEFAULT_HOSPITAL_KEYWORD) {
  return useQuery({
    queryKey: [...NEARBY_HOSPITALS_QUERY_KEY, coordinate?.latitude, coordinate?.longitude, keyword],
    queryFn: () => mapApi.getNearbyHospitals({ latitude: coordinate!.latitude, longitude: coordinate!.longitude, keyword }),
    enabled: coordinate !== null,
    retry: (failureCount, error) =>
      !(error instanceof ApiError && error.status < 500) && failureCount < MAX_RETRY,
  });
}
