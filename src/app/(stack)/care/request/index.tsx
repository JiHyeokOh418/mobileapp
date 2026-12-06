import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import CareRequestForm, { careRequestErrorMessage, type CareRequestFormValue } from '@/components/care/CareRequestForm';
import KakaoMapView from '@/components/care/KakaoMapView';
import { PrimaryButton } from '@/components/common/Buttons';
import { Card } from '@/components/common/ListRow';
import TitleBar from '@/components/layout/TitleBar';
import { useCreateCareRequest, useMyCareRequest } from '@/hooks/useCareRequest';
import { getMyPlace, type MyPlace } from '@/lib/location';
import { goBack } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

type PlaceState = { kind: 'loading' } | { kind: 'ok'; place: MyPlace } | { kind: 'fail' };

function LocationSection({ state, onRetry }: { state: PlaceState; onRetry: () => void }) {
  return (
    <View>
      <Text className="mb-3 font-noto-bold text-15 text-ink">내 위치</Text>
      <Card className="p-4">
        <View className="flex-row items-center gap-2">
          <Ionicons name="location-outline" size={18} color={colors.primary} />
          {state.kind === 'loading' ? (
            <ActivityIndicator className="flex-1 items-start" color={colors.primary} />
          ) : (
            <Text className="flex-1 font-noto text-15 text-ink" numberOfLines={1}>
              {state.kind === 'ok' ? state.place.address : '위치를 확인하지 못했어요'}
            </Text>
          )}
          {/* ponytail: '변경'은 현재 위치를 다시 찾는다. 주소 검색이 필요하면 주소 검색 화면 추가 */}
          <Pressable accessibilityRole="button" accessibilityLabel="위치 다시 찾기" onPress={onRetry} hitSlop={8}>
            <Text className="font-noto-medium text-14 text-primary">{state.kind === 'fail' ? '다시 찾기' : '변경'}</Text>
          </Pressable>
        </View>
        {state.kind === 'ok' ? (
          <View className="mt-3 h-[120px] overflow-hidden rounded-card" pointerEvents="none">
            <KakaoMapView center={state.place} myLocation={state.place} hospitals={[]} selectedId={null} onSelectHospital={() => {}} />
          </View>
        ) : state.kind === 'fail' ? (
          <Text className="mt-2 font-noto text-12 text-ink-sub">위치 권한과 GPS 를 켠 뒤 다시 찾아 주세요</Text>
        ) : null}
      </Card>
      <Text className="mt-2 font-noto text-12 text-ink-muted">병원에는 시·군·구까지만 보여요</Text>
    </View>
  );
}

// 화면-24 진료 요청 작성 (S6)
export default function CareRequestScreen() {
  const insets = useSafeAreaInsets();
  const active = useMyCareRequest();
  const { nearby } = useCreateCareRequest();
  const [form, setForm] = useState<CareRequestFormValue>({ type: null, time: null, memo: '' });
  const [place, setPlace] = useState<PlaceState>({ kind: 'loading' });

  const findPlace = useCallback(() => {
    void getMyPlace().then((p) => setPlace(p ? { kind: 'ok', place: p } : { kind: 'fail' }));
  }, []);
  useEffect(findPlace, [findPlace]);
  const locate = () => {
    setPlace({ kind: 'loading' });
    findPlace();
  };

  const hasActive = Boolean(active.data);
  const canSubmit = !hasActive && form.type !== null && place.kind === 'ok';

  const submit = () => {
    if (!canSubmit || place.kind !== 'ok' || !form.type) return;
    const { place: p } = place;
    nearby.mutate(
      {
        requestType: form.type,
        sido: p.sido,
        sigungu: p.sigungu,
        latitude: p.latitude,
        longitude: p.longitude,
        address: p.address,
        preferredTime: form.time ?? undefined,
        memo: form.memo.trim() || undefined,
      },
      // 진행 중 요청이 있었으면(409) 배너가 뜨게 다시 확인
      // TODO(crisis): 응답 status 가 crisis 여도 지금은 대기 화면으로 가서 "진행 중인 진료 요청이 없어요"가 보인다 (팀 결정 전까지 보류)
      { onSuccess: () => router.replace('/care/waiting'), onError: () => void active.refetch() },
    );
  };

  return (
    <View className="flex-1 bg-app">
      <ScrollView
        contentContainerClassName="px-4 pb-6"
        contentContainerStyle={{ paddingTop: insets.top + layout.screenPaddingTop }}
        keyboardShouldPersistTaps="handled"
      >
        <TitleBar title="진료 요청" onPressBack={() => goBack('/care/hospitals')} />

        {hasActive ? (
          <View className="mt-3 flex-row items-center gap-2 rounded-card border border-warn-text/30 bg-warn-bg p-4">
            <Ionicons name="alert-circle-outline" size={20} color={colors['warn-text']} />
            <Text className="flex-1 font-noto-medium text-14 text-ink">이미 진행 중인 요청이 있어요</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace('/care/waiting')}
              className="h-8 justify-center rounded-full border border-warn-text bg-surface px-3 active:opacity-70"
            >
              <Text className="font-noto-medium text-13 text-warn-text">요청 보러 가기</Text>
            </Pressable>
          </View>
        ) : (
          <View className="mt-3 rounded-card bg-selected p-4">
            <Text className="font-noto text-14 text-ink">가까운 병원에 요청을 보내면, 연락 가능한 병원이 먼저 연락드려요.</Text>
          </View>
        )}

        <View className="mt-5">
          <CareRequestForm
            value={form}
            onChange={setForm}
            disabled={hasActive}
            middle={<LocationSection state={place} onRetry={locate} />}
          />
        </View>

        <View className={cn('mt-4 flex-row items-center justify-center gap-1', hasActive && 'opacity-50')}>
          <Ionicons name="lock-closed-outline" size={13} color={colors['ink-muted']} />
          <Text className="font-noto text-12 text-ink-muted">요청 내용은 연락받은 병원에만 전달돼요</Text>
        </View>
        {nearby.isError ? <Text className="mt-3 text-center font-noto text-13 text-danger">{careRequestErrorMessage(nearby.error)}</Text> : null}
      </ScrollView>

      <View className="bg-app px-4 pt-2" style={{ paddingBottom: insets.bottom + 24 }}>
        <PrimaryButton label="요청 보내기" onPress={submit} disabled={!canSubmit} loading={nearby.isPending} />
      </View>
    </View>
  );
}
