import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiError } from '@/apis/client';
import { DEFAULT_HOSPITAL_KEYWORD } from '@/apis/map.api';
import HospitalSheet, { type HospitalSheetState } from '@/components/care/HospitalSheet';
import KakaoMapView from '@/components/care/KakaoMapView';
import RoundIconButton from '@/components/layout/RoundIconButton';
import { NEARBY_HOSPITALS_QUERY_KEY, useNearbyHospitals, type Coordinate } from '@/hooks/useNearbyHospitals';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

/** 위치를 모를 때 기본 좌표 (서울시청) */
const DEFAULT_COORDINATE: Coordinate = { latitude: 37.5666, longitude: 126.9784 };

/** 동의가 없을 때 서버 403 detail 의 앞부분 (client.ts 와 같은 값) */
const CONSENT_REQUIRED_PREFIX = 'CONSENT_REQUIRED';

const TITLE = '가까운 마음 병원';
const LOCATION_DENIED_MESSAGE = '위치 권한을 허용하면 내 주변 병원을 보여드려요';
const SEARCH_PLACEHOLDER = '병원 이름이나 진료과를 입력해 주세요';

// TODO: 진료 중·예약 가능·야간·주말 정보가 백엔드에 없어서 지금은 선택 상태만 바뀌고 목록은 거르지 않는다
const FILTERS = ['진료 중', '예약 가능', '야간 진료', '주말 진료'] as const;
type HospitalFilter = (typeof FILTERS)[number];

/** 현재 위치. 권한이 없거나 실패하면 null */
async function getCurrentCoordinate(): Promise<Coordinate | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== Location.PermissionStatus.GRANTED) return null;
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { latitude: coords.latitude, longitude: coords.longitude };
  } catch (error) {
    console.warn('[hospitals] location failed', error);
    return null;
  }
}

// 화면-23 가까운 마음 병원
export default function NearbyHospitals() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  /** 병원 검색 기준 좌표 (위치 확인 전에는 null → 조회하지 않음) */
  const [searchCoordinate, setSearchCoordinate] = useState<Coordinate | null>(null);
  /** 지도 중심. 현재 위치 버튼을 누를 때마다 새 객체로 바꿔 지도를 다시 이동시킨다 */
  const [mapCenter, setMapCenter] = useState<Coordinate>(DEFAULT_COORDINATE);
  const [myLocation, setMyLocation] = useState<Coordinate | null>(null);
  const [isLocationDenied, setIsLocationDenied] = useState(false);

  const [keyword, setKeyword] = useState(DEFAULT_HOSPITAL_KEYWORD);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<HospitalFilter | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const query = useNearbyHospitals(searchCoordinate, keyword);
  const hospitals = query.data?.places ?? [];
  // 처음엔 가장 가까운 병원, 마커를 누르면 그 병원 (검색 결과가 바뀌어 없어지면 다시 가장 가까운 병원)
  const selected = hospitals.find((hospital) => hospital.placeId === selectedId) ?? hospitals[0] ?? null;

  /** 확인한 위치로 지도 이동 + 다시 검색 (권한이 없으면 기본 좌표) */
  const applyLocation = useCallback((coordinate: Coordinate | null) => {
    const next = coordinate ?? DEFAULT_COORDINATE;
    setIsLocationDenied(coordinate === null);
    setMyLocation(coordinate);
    setMapCenter({ ...next });
    setSearchCoordinate(next);
    setSelectedId(null);
    // 좌표가 그대로여도 다시 검색한다 (좌표가 바뀌었으면 새 쿼리 키로 어차피 새로 불러온다)
    void queryClient.invalidateQueries({ queryKey: NEARBY_HOSPITALS_QUERY_KEY });
  }, [queryClient]);

  // 화면 진입 시 내 위치 확인 (확인 전에 화면을 나가면 반영하지 않는다)
  useEffect(() => {
    let isActive = true;
    void getCurrentCoordinate().then((coordinate) => {
      if (isActive) applyLocation(coordinate);
    });
    return () => {
      isActive = false;
    };
  }, [applyLocation]);

  const locate = () => {
    void getCurrentCoordinate().then(applyLocation);
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/mypage');
  };

  const submitSearch = () => {
    const next = searchText.trim();
    setKeyword(next || DEFAULT_HOSPITAL_KEYWORD);
    setSelectedId(null);
  };

  const toggleSearch = () => {
    setIsSearchOpen((open) => !open);
  };

  const sheetState = ((): HospitalSheetState => {
    if (searchCoordinate === null || query.isPending) return { kind: 'loading' };
    if (query.isError) {
      const { error } = query;
      // 위치정보 동의 없음 (기능별 선택 동의 403 은 client.ts 가 그대로 던진다)
      // 동의하고 돌아오면 동의 저장(useUpdateConsents)이 조회를 다시 불러온다
      if (error instanceof ApiError && error.status === 403 && error.detail.startsWith(CONSENT_REQUIRED_PREFIX)) {
        return { kind: 'consent', onOpenConsents: () => router.push('/settings/consents') };
      }
      return { kind: 'error', onRetry: () => void query.refetch() };
    }
    if (!selected) return { kind: 'empty' };
    return {
      kind: 'hospital',
      hospital: selected,
      // 전화번호가 없으면 시트의 전화 버튼이 비활성이라 호출되지 않는다
      onCall: () => void Linking.openURL(`tel:${selected.phone}`),
      // 카카오맵 길찾기 웹 (내 위치를 알면 출발지로 넘긴다)
      onDirections: () =>
        router.push({
          pathname: '/care/directions',
          params: {
            name: selected.name,
            latitude: String(selected.latitude),
            longitude: String(selected.longitude),
            ...(myLocation && {
              fromLatitude: String(myLocation.latitude),
              fromLongitude: String(myLocation.longitude),
            }),
          },
        }),
      // 병원 지정 요청은 만들지 않음(12-09 D3: 항상 가까운 3곳)
      onRequest: () => router.push('/care/request'),
    };
  })();

  return (
    <View className="flex-1 bg-app">
      <KakaoMapView
        center={mapCenter}
        myLocation={myLocation}
        hospitals={hospitals}
        selectedId={selected?.placeId ?? null}
        onSelectHospital={setSelectedId}
      />

      {/* 지도 위에 떠 있는 헤더 (상태바 인셋은 기기마다 달라 style 로) */}
      <View className="absolute inset-x-0 top-0" style={{ paddingTop: insets.top + 8 }} pointerEvents="box-none">
        <View className="flex-row items-center justify-between px-4" pointerEvents="box-none">
          <RoundIconButton icon="chevron-back" accessibilityLabel="뒤로 가기" onPress={goBack} />
          <View className="h-11 justify-center rounded-full bg-surface px-5 ios:shadow-card android:elevation-card">
            <Text className="font-noto-bold text-16 text-ink" accessibilityRole="header">
              {TITLE}
            </Text>
          </View>
          <RoundIconButton
            icon={isSearchOpen ? 'close' : 'search'}
            accessibilityLabel={isSearchOpen ? '검색 닫기' : '병원 검색'}
            onPress={toggleSearch}
          />
        </View>

        {isSearchOpen && (
          <View className="mx-4 mt-3 h-11 flex-row items-center gap-2 rounded-full border border-line bg-surface px-4 ios:shadow-card android:elevation-card">
            <Ionicons name="search" size={18} color={colors['ink-muted']} />
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              onSubmitEditing={submitSearch}
              placeholder={SEARCH_PLACEHOLDER}
              placeholderTextColor={colors['ink-hint']}
              returnKeyType="search"
              autoFocus
              accessibilityLabel="병원 검색어"
              className="flex-1 font-noto text-14 text-ink"
            />
          </View>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-3 flex-grow-0"
          contentContainerClassName="gap-2 px-4"
        >
          {FILTERS.map((filter) => {
            const isSelected = selectedFilter === filter;
            return (
              <Pressable
                key={filter}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSelectedFilter(isSelected ? null : filter)}
                className={cn(
                  'h-9 justify-center rounded-full border px-4 active:opacity-70',
                  isSelected ? 'border-primary bg-primary' : 'border-line bg-surface',
                )}
              >
                <Text
                  className={cn('font-noto-medium text-13', isSelected ? 'text-on-primary' : 'text-ink')}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {isLocationDenied && (
          <View className="mx-4 mt-3 flex-row items-center gap-2 rounded-card bg-surface px-3.5 py-2.5 ios:shadow-card android:elevation-card">
            <Ionicons name="location-outline" size={16} color={colors.primary} />
            <Text className="flex-1 font-noto text-12 text-ink-sub">{LOCATION_DENIED_MESSAGE}</Text>
          </View>
        )}
      </View>

      <HospitalSheet
        state={sheetState}
        bottomInset={insets.bottom}
        floating={<RoundIconButton icon="locate" accessibilityLabel="현재 위치로 이동" onPress={locate} />}
      />
    </View>
  );
}
