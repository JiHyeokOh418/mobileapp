/**
 * 가까운 마음 병원 mock (화면-23). map.api.ts 의 MapApi 와 같은 모양으로 응답한다.
 * 병원 위치는 요청한 좌표를 기준으로 떨어진 거리(m)로 만든다 → 어디서 열어도 지도에 내 주변 병원이 보인다.
 * 시안 값: 숨쉼 정신건강의학과의원, 350m, 서울 광명로 12, 3층, 이하늘 원장, 09:00 – 18:00
 */
import {
  DEFAULT_HOSPITAL_KEYWORD,
  DEFAULT_HOSPITAL_RADIUS,
  type MapApi,
  type NearbyHospital,
} from '@/apis/map.api';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** 위도 1도의 길이 (m) */
const METERS_PER_LAT_DEGREE = 111_320;

/** 기준점에서 북쪽·동쪽으로 떨어진 거리(m) → 좌표 */
function offset(latitude: number, longitude: number, northM: number, eastM: number) {
  return {
    latitude: latitude + northM / METERS_PER_LAT_DEGREE,
    longitude: longitude + eastM / (METERS_PER_LAT_DEGREE * Math.cos((latitude * Math.PI) / 180)),
  };
}

type MockHospital = Omit<NearbyHospital, 'latitude' | 'longitude' | 'distanceM'> & {
  /** 기준점에서 북쪽(+)·동쪽(+)으로 떨어진 거리 (m) */
  northM: number;
  eastM: number;
};

const MOCK_HOSPITALS: MockHospital[] = [
  {
    placeId: 'mock-1',
    name: '숨쉼 정신건강의학과의원',
    categoryName: '의료,건강 > 병원 > 정신건강의학과',
    categoryGroupCode: 'HP8',
    phone: '02-1234-5678',
    address: '서울 광명동 101-3',
    roadAddress: '서울 광명로 12, 3층',
    isOpenNow: true,
    doctorName: '이하늘 원장',
    doctorTitle: '정신건강의학과 전문의',
    todayHours: '09:00 – 18:00',
    northM: 280,
    eastM: 210,
  },
  {
    placeId: 'mock-2',
    name: '온마음 정신건강의학과의원',
    categoryName: '의료,건강 > 병원 > 정신건강의학과',
    categoryGroupCode: 'HP8',
    phone: '02-2345-6789',
    roadAddress: '서울 광명로 48, 5층',
    isOpenNow: true,
    doctorName: '김바다 원장',
    doctorTitle: '정신건강의학과 전문의',
    todayHours: '10:00 – 21:00',
    northM: 620,
    eastM: -380,
  },
  {
    placeId: 'mock-3',
    name: '쉼표 마음클리닉',
    categoryName: '의료,건강 > 병원 > 정신건강의학과',
    categoryGroupCode: 'HP8',
    phone: '02-3456-7890',
    roadAddress: '서울 판교역로 7, 2층',
    isOpenNow: false,
    todayHours: '09:30 – 17:30',
    northM: -540,
    eastM: 720,
  },
  {
    placeId: 'mock-4',
    name: '봄날 정신건강의학과의원',
    categoryName: '의료,건강 > 병원 > 정신건강의학과',
    categoryGroupCode: 'HP8',
    phone: null,
    roadAddress: '서울 운중로 25, 4층',
    northM: 1100,
    eastM: 900,
  },
  {
    placeId: 'mock-5',
    name: '다온 신경정신과의원',
    categoryName: '의료,건강 > 병원 > 정신건강의학과',
    categoryGroupCode: 'HP8',
    phone: '02-4567-8901',
    roadAddress: '서울 백현로 3, 6층',
    isOpenNow: true,
    doctorName: '박하람 원장',
    doctorTitle: '정신건강의학과 전문의',
    northM: -1400,
    eastM: -1200,
  },
];

export const mockMapApi: MapApi = {
  getNearbyHospitals: async ({
    latitude,
    longitude,
    radius = DEFAULT_HOSPITAL_RADIUS,
    keyword = DEFAULT_HOSPITAL_KEYWORD,
  }) => {
    await delay(400);

    // 검색어는 이름·카테고리에 들어 있는 병원만 (기본 검색어 '정신건강의학과'는 카테고리라 모두 해당)
    const places = MOCK_HOSPITALS.filter(
      (hospital) => hospital.name.includes(keyword) || (hospital.categoryName ?? '').includes(keyword),
    )
      .map(({ northM, eastM, ...hospital }) => ({
        ...hospital,
        ...offset(latitude, longitude, northM, eastM),
        distanceM: Math.round(Math.hypot(northM, eastM)),
      }))
      .filter((hospital) => hospital.distanceM <= radius)
      .sort((a, b) => a.distanceM - b.distanceM);

    return { totalCount: places.length, pageableCount: places.length, isEnd: true, places };
  },
};
