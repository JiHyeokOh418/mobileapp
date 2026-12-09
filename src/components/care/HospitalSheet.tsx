import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import type { NearbyHospital } from '@/apis/map.api';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

/** 도보 1분 거리 (m, 성인 평균 걸음 약 4km/h) */
const WALK_METERS_PER_MINUTE = 67;

export const HOSPITAL_SHEET_COPY = {
  consentRequired: '주변 병원을 찾으려면 위치정보 이용 동의가 필요해요',
  openConsents: '동의하러 가기',
  loadFailed: '병원 정보를 불러오지 못했어요',
  retry: '다시 시도',
  empty: '주변에 찾은 병원이 없어요',
  openNow: '진료 중',
  call: '전화하기',
  directions: '길찾기',
  request: '가까운 병원에 요청하기',
} as const;

/** 시트에 보여줄 상태 */
export type HospitalSheetState =
  | { kind: 'loading' }
  | { kind: 'consent'; onOpenConsents: () => void }
  | { kind: 'error'; onRetry: () => void }
  | { kind: 'empty' }
  | {
      kind: 'hospital';
      hospital: NearbyHospital;
      onCall: () => void;
      onDirections: () => void;
      onRequest: () => void;
    };

interface HospitalSheetProps {
  state: HospitalSheetState;
  /** 시트 위에 떠 있는 버튼 (현재 위치) */
  floating?: ReactNode;
  /** 하단 안전 영역 (홈 인디케이터) */
  bottomInset: number;
}

/** "350m · 도보 5분 · 도로명주소" (거리가 없으면 거리·도보 생략) */
function formatHospitalMeta(hospital: NearbyHospital) {
  const parts: string[] = [];
  if (hospital.distanceM != null) {
    const distance =
      hospital.distanceM >= 1000 ? `${(hospital.distanceM / 1000).toFixed(1)}km` : `${hospital.distanceM}m`;
    parts.push(distance, `도보 ${Math.max(1, Math.ceil(hospital.distanceM / WALK_METERS_PER_MINUTE))}분`);
  }
  const address = hospital.roadAddress || hospital.address;
  if (address) parts.push(address);
  return parts.join(' · ');
}

function Message({ children }: { children: ReactNode }) {
  return <View className="min-h-[120px] items-center justify-center gap-3 px-4">{children}</View>;
}

/** 안내 아래 작은 알약 버튼 (다시 시도·동의하러 가기) */
function MessageButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="rounded-full bg-soft-blue px-4 py-2 active:opacity-70">
      <Text className="font-noto-bold text-13 text-primary">{label}</Text>
    </Pressable>
  );
}

function HospitalInfo({ hospital, onCall, onDirections, onRequest }: Extract<HospitalSheetState, { kind: 'hospital' }>) {
  const meta = formatHospitalMeta(hospital);
  const canCall = Boolean(hospital.phone);

  return (
    <View>
      <View className="flex-row items-center gap-2">
        <Text className="shrink font-noto-bold text-18 text-ink" numberOfLines={1}>
          {hospital.name}
        </Text>
        {hospital.isOpenNow && (
          <View className="rounded-md bg-soft-blue px-2 py-0.5">
            <Text className="font-noto-bold text-12 text-primary">{HOSPITAL_SHEET_COPY.openNow}</Text>
          </View>
        )}
      </View>
      {meta !== '' && (
        <Text className="mt-1 font-noto text-13 text-ink-muted" numberOfLines={1}>
          {meta}
        </Text>
      )}

      {hospital.doctorName && (
        <View className="mt-4 flex-row items-center gap-3 rounded-card border border-line bg-surface px-4 py-3.5">
          <View className="h-10 w-10 items-center justify-center rounded-full bg-soft-blue">
            <Ionicons name="person" size={20} color={colors.primary} />
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="font-noto-bold text-14 text-ink">{hospital.doctorName}</Text>
            {hospital.doctorTitle && (
              <Text className="font-noto text-12 text-ink-muted">{hospital.doctorTitle}</Text>
            )}
          </View>
        </View>
      )}

      {hospital.todayHours && (
        <View className="mt-3 self-start rounded-md bg-tile-off px-2.5 py-1">
          <Text className="font-noto text-12 text-ink-sub">오늘 {hospital.todayHours}</Text>
        </View>
      )}

      <View className="mt-5 flex-row gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={HOSPITAL_SHEET_COPY.call}
          accessibilityState={{ disabled: !canCall }}
          disabled={!canCall}
          onPress={onCall}
          className={cn(
            'h-12 flex-1 items-center justify-center rounded-card border border-line bg-surface active:opacity-70',
            !canCall && 'opacity-40',
          )}
        >
          <Text className="font-noto-bold text-15 text-ink">{HOSPITAL_SHEET_COPY.call}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={HOSPITAL_SHEET_COPY.directions}
          onPress={onDirections}
          className="h-12 flex-1 items-center justify-center rounded-card border border-line bg-surface active:opacity-70"
        >
          <Text className="font-noto-bold text-15 text-ink">{HOSPITAL_SHEET_COPY.directions}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={HOSPITAL_SHEET_COPY.request}
          onPress={onRequest}
          className="h-12 flex-[2] items-center justify-center rounded-card bg-primary active:opacity-70"
        >
          <Text className="font-noto-bold text-15 text-on-primary">{HOSPITAL_SHEET_COPY.request}</Text>
        </Pressable>
      </View>
    </View>
  );
}

/**
 * 화면-23 하단 병원 정보 시트 (고정 카드, 드래그 없음).
 * 선택한 병원 정보 또는 불러오는 중·동의 필요·실패·결과 없음 안내를 보여준다.
 */
export default function HospitalSheet({ state, floating, bottomInset }: HospitalSheetProps) {
  return (
    <View className="absolute inset-x-0 bottom-0">
      {floating && <View className="mb-3 items-end px-4">{floating}</View>}
      <View
        className="rounded-t-sheet bg-surface px-4 ios:shadow-sheet android:elevation-sheet"
        // 하단 안전 영역은 기기마다 달라 className 으로 줄 수 없음
        style={{ paddingBottom: bottomInset + 16 }}
      >
        {/* 핸들 (20dp 영역) */}
        <View className="mb-2 h-5 items-center justify-center">
          <View className="h-1 w-9 rounded-full bg-sheet-handle" />
        </View>

        {state.kind === 'loading' && (
          <Message>
            <ActivityIndicator color={colors.primary} />
          </Message>
        )}
        {state.kind === 'consent' && (
          <Message>
            <Text className="text-center font-noto text-14 text-ink-sub">{HOSPITAL_SHEET_COPY.consentRequired}</Text>
            <MessageButton label={HOSPITAL_SHEET_COPY.openConsents} onPress={state.onOpenConsents} />
          </Message>
        )}
        {state.kind === 'error' && (
          <Message>
            <Text className="font-noto text-14 text-ink-sub">{HOSPITAL_SHEET_COPY.loadFailed}</Text>
            <MessageButton label={HOSPITAL_SHEET_COPY.retry} onPress={state.onRetry} />
          </Message>
        )}
        {state.kind === 'empty' && (
          <Message>
            <Text className="font-noto text-14 text-ink-sub">{HOSPITAL_SHEET_COPY.empty}</Text>
          </Message>
        )}
        {state.kind === 'hospital' && <HospitalInfo {...state} />}
      </View>
    </View>
  );
}
