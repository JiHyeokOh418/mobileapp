import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { calendarApi } from '@/apis/calendar.api';
import { PrimaryButton, SecondaryButton } from '@/components/common/Buttons';
import ListRow, { Card } from '@/components/common/ListRow';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import TitleBar from '@/components/layout/TitleBar';
import { CALENDAR_QUERY_KEY } from '@/hooks/useSchedule';
import { useMyCareRequest } from '@/hooks/useCareRequest';
import { goBack } from '@/lib/navigation';
import { formatDateTime, formatMeridiemTime } from '@/lib/time';
import { colors, layout } from '@/theme';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row py-2">
      <Text className="w-24 font-noto text-14 text-ink-sub">{label}</Text>
      <Text className="flex-1 font-noto text-15 text-ink">{value}</Text>
    </View>
  );
}

/**
 * 화면-27 진료 예약 확정 (S9)
 * 환자용 예약 상세 API 가 없어 받을 수 있는 값만 조합한다.
 * - 시각: params.date 의 캘린더 하루 일정에서 appointmentId 가 같은 일정
 * - 병원: /me 캐시(연결됨일 때만, 예약 확정 뒤에는 비어 있음)
 * TODO: 담당 선생님·연락 방식·확정 후 병원 정보는 GET /care-requests/appointments/{id} 같은 API 가 생기면 채운다
 */
export default function CareConfirmed() {
  const insets = useSafeAreaInsets();
  const { id, date, requestId } = useLocalSearchParams<{ id: string; date?: string; requestId?: string }>();
  const appointmentId = Number(id);
  const day = useQuery({
    queryKey: [...CALENDAR_QUERY_KEY, 'day', date],
    queryFn: () => calendarApi.getDay(date!),
    enabled: Boolean(date),
  });
  const request = useMyCareRequest().data;
  const hospital = request && String(request.requestId) === requestId ? request.hospital : null;
  const schedule = day.data?.schedules.find((s) => s.appointmentId === appointmentId);

  const when = schedule
    ? `${formatDateTime(schedule.startAt)}${schedule.endAt ? ` ~ ${formatMeridiemTime(schedule.endAt).replace(/^오[전후] /, '')}` : ''}`
    : null;

  let body;
  if (date && day.isPending) body = <LoadingView />;
  else if (day.isError) body = <ErrorView onRetry={() => day.refetch()} />;
  else
    body = (
      <>
        <View className="mt-6 items-center">
          <View className="h-[72px] w-[72px] items-center justify-center rounded-full bg-mint-bg">
            <Ionicons name="checkmark" size={36} color={colors['mint-text']} />
          </View>
          <Text className="mt-4 font-noto-bold text-20 text-ink">진료 예약이 확정됐어요</Text>
        </View>
        <Card className="mt-6 px-4 py-3">
          <Text className="border-b border-line pb-3 font-noto-bold text-17 text-ink">{when ?? '예약 시각은 캘린더에서 확인해 주세요'}</Text>
          <View className="pt-1">
            {hospital?.name ? <InfoRow label="병원" value={hospital.name} /> : null}
            {hospital?.address ? <InfoRow label="주소" value={hospital.address} /> : null}
            {schedule?.title ? <InfoRow label="일정" value={schedule.title} /> : null}
          </View>
        </Card>
        <Card className="mt-3">
          <ListRow icon="calendar-outline" title="내 캘린더에 자동으로 추가했어요" onPress={() => router.push('/record/calendar')} />
        </Card>
        <View className="flex-1" />
        <View className="mt-6 flex-row gap-2">
          {hospital?.address ? (
            <SecondaryButton
              label="길찾기"
              onPress={() => void Linking.openURL(`https://map.kakao.com/link/search/${encodeURIComponent(hospital.address!)}`)}
              className="flex-1"
            />
          ) : null}
          {requestId ? (
            <PrimaryButton label="채팅 열기" onPress={() => router.push({ pathname: '/care/chat/[id]', params: { id: requestId } })} className="flex-1" />
          ) : null}
        </View>
      </>
    );

  return (
    <ScrollView
      className="flex-1 bg-app"
      contentContainerClassName="grow px-4"
      contentContainerStyle={{ paddingTop: insets.top + layout.screenPaddingTop, paddingBottom: insets.bottom + 24 }}
    >
      <TitleBar title="예약 확정" onPressBack={() => goBack('/home')} />
      {Number.isFinite(appointmentId) ? body : <ErrorView message="예약 정보를 찾지 못했어요" />}
    </ScrollView>
  );
}
