import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { CareAppointmentDetail } from '@/apis/careRequest.api';
import { ApiError } from '@/apis/client';
import { PrimaryButton, SecondaryButton } from '@/components/common/Buttons';
import ListRow, { Card } from '@/components/common/ListRow';
import { EmptyView, ErrorView, LoadingView } from '@/components/common/StateView';
import TitleBar from '@/components/layout/TitleBar';
import { useCareAppointment } from '@/hooks/useCareRequest';
import { goBack, resetTo } from '@/lib/navigation';
import { formatDateTime, formatMeridiemTime, toDateKey } from '@/lib/time';
import { colors, layout } from '@/theme';

const CONTACT_LABEL: Record<CareAppointmentDetail['contactMethod'], string> = { phone: '전화', chat: '채팅' };
const STATUS_TITLE: Partial<Record<CareAppointmentDetail['status'], string>> = {
  cancelled: '취소된 예약이에요',
  completed: '진료를 마쳤어요',
  no_show: '방문하지 않은 예약이에요',
};

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row py-2">
      <Text className="w-24 font-noto text-14 text-ink-sub">{label}</Text>
      <Text className="flex-1 font-noto text-15 text-ink">{value}</Text>
    </View>
  );
}

/** 좌표가 있으면 길찾기 화면(카카오 길찾기 링크), 없으면 주소 검색 링크 */
function openDirections(hospital: CareAppointmentDetail['hospital']) {
  if (hospital.latitude != null && hospital.longitude != null) {
    router.push({
      pathname: '/care/directions',
      params: { name: hospital.name, latitude: String(hospital.latitude), longitude: String(hospital.longitude) },
    });
  } else {
    void Linking.openURL(`https://map.kakao.com/link/search/${encodeURIComponent(hospital.address)}`);
  }
}

// 화면-27 진료 예약 확정 (S9): GET /care-requests/appointments/{id}
export default function CareConfirmed() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useCareAppointment(Number(id));
  const a = query.data;

  let body;
  if (!Number.isFinite(Number(id)) || (query.error instanceof ApiError && query.error.status === 404))
    body = <EmptyView message="예약을 찾을 수 없어요" actionLabel="홈으로" onAction={() => router.replace('/home')} />;
  else if (query.isPending) body = <LoadingView />;
  else if (query.isError || !a) body = <ErrorView onRetry={() => query.refetch()} />;
  else {
    const when = `${formatDateTime(a.scheduledAt)}${a.endAt ? ` ~ ${formatMeridiemTime(a.endAt).replace(/^오[전후] /, '')}` : ''}`;
    body = (
      <>
        <View className="mt-6 items-center">
          <View className="h-[72px] w-[72px] items-center justify-center rounded-full bg-mint-bg">
            <Ionicons name="checkmark" size={36} color={colors['mint-text']} />
          </View>
          <Text className="mt-4 font-noto-bold text-20 text-ink">{STATUS_TITLE[a.status] ?? '진료 예약이 확정됐어요'}</Text>
        </View>
        <Card className="mt-6 px-4 py-3">
          <Text className="border-b border-line pb-3 font-noto-bold text-17 text-ink">{when}</Text>
          <View className="pt-1">
            <InfoRow label="담당 선생님" value={`${a.doctor.name} 선생님`} />
            <InfoRow label="연락 방식" value={CONTACT_LABEL[a.contactMethod]} />
            <InfoRow label="병원" value={a.hospital.name} />
            <InfoRow label="주소" value={a.hospital.address} />
            {a.hospital.phone ? <InfoRow label="전화" value={a.hospital.phone} /> : null}
          </View>
        </Card>
        <Card className="mt-3">
          <ListRow
            icon="calendar-outline"
            title="내 캘린더에 자동으로 추가했어요"
            onPress={() => router.push({ pathname: '/record/calendar', params: { date: toDateKey(a.scheduledAt) } })}
          />
        </Card>
        <View className="flex-1" />
        <View className="mt-6 flex-row gap-2">
          <SecondaryButton label="길찾기" onPress={() => openDirections(a.hospital)} className="flex-1" />
          {a.requestId ? (
            <PrimaryButton
              label="채팅 열기"
              onPress={() => router.push({ pathname: '/care/chat/[id]', params: { id: a.requestId! } })}
              className="flex-1"
            />
          ) : null}
        </View>
        {/* 진료 요청 화면들을 닫고 홈으로 (뒤로 가기로 요청 화면에 돌아가지 않게) */}
        <SecondaryButton label="홈으로" onPress={() => resetTo('/home')} className="mt-2" />
      </>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-app"
      contentContainerClassName="grow px-4"
      contentContainerStyle={{ paddingTop: insets.top + layout.screenPaddingTop, paddingBottom: insets.bottom + 24 }}
    >
      <TitleBar title="예약 확정" onPressBack={() => goBack('/home')} />
      {body}
    </ScrollView>
  );
}
