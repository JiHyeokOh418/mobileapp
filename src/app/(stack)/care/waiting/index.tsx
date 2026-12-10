import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Fragment } from 'react';
import { Alert, Image, Linking, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { REQUEST_TYPE_LABEL, type CareRequest, type LatestCareRequest } from '@/apis/careRequest.api';
import { PrimaryButton, SecondaryButton } from '@/components/common/Buttons';
import { Card, IconTile } from '@/components/common/ListRow';
import { EmptyView, ErrorView, LoadingView } from '@/components/common/StateView';
import TitleBar from '@/components/layout/TitleBar';
import { useCancelCareRequest, useLatestCareRequest } from '@/hooks/useCareRequest';
import { goBack, resetTo } from '@/lib/navigation';
import { formatDateTime, formatMeridiemTime } from '@/lib/time';
import { cn } from '@/lib/utils';
import { colors, layout } from '@/theme';

const MASCOT = require('@/assets/images/mypage/mascot-default.png');
const STEPS = ['요청됨', '연락 중', '연결됨'] as const;
/** [가정] 끝난 요청(만료·취소·예약)은 만든 지 이 기간 안에만 결과로 보여 준다 */
const RESULT_VISIBLE_DAYS = 7;

const isRecent = (request: CareRequest) =>
  Date.now() - new Date(request.createdAt).getTime() <= RESULT_VISIBLE_DAYS * 86_400_000;

function Stepper({ current }: { current: 0 | 1 | 2 }) {
  return (
    <View className="mt-6 px-6">
      <View className="flex-row items-center">
        {STEPS.map((_, i) => (
          <Fragment key={i}>
            {i > 0 && <View className={cn('h-0.5 flex-1', i <= current ? 'bg-primary' : 'bg-divider')} />}
            <View
              className={cn(
                'items-center justify-center rounded-full',
                i === current ? 'h-5 w-5 bg-primary/25' : 'h-3 w-3',
                i < current && 'bg-primary',
                i > current && 'bg-divider',
              )}
            >
              {i === current && <View className="h-3 w-3 rounded-full bg-primary" />}
            </View>
          </Fragment>
        ))}
      </View>
      <View className="-mx-6 mt-2 flex-row justify-between">
        {STEPS.map((label, i) => (
          <Text
            key={label}
            className={cn('w-20 text-center text-13', i === current ? 'font-noto-bold text-primary' : 'font-noto text-ink')}
          >
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row py-2">
      <Text className="w-24 font-noto text-14 text-ink-sub">{label}</Text>
      <Text className="flex-1 font-noto text-15 text-ink">{value}</Text>
    </View>
  );
}

function Mascot() {
  return <Image source={MASCOT} className="h-[96px] w-[96px] self-center" resizeMode="contain" accessibilityLabel="마음이" />;
}

/** 상담전화 안내 (request.crisisGuide 일 때만, 12-09 결정 D5) */
function CrisisGuide() {
  return (
    <Card className="mt-5 p-4">
      <Text className="font-noto-bold text-15 text-ink">혼자 견디기 힘들 땐 바로 이야기할 수 있어요</Text>
      <Text className="mt-1 font-noto text-13 text-ink-sub">병원에 연락하는 동안에도 언제든 전화할 수 있어요.</Text>
      <View className="mt-3 gap-2">
        <SecondaryButton label="109 자살예방 상담전화" onPress={() => void Linking.openURL('tel:109')} />
        <SecondaryButton label="1577-0199 정신건강 상담" onPress={() => void Linking.openURL('tel:15770199')} />
      </View>
    </Card>
  );
}

/** (a) 연락 중 */
function Contacting({ request, onCancel, cancelling }: { request: CareRequest; onCancel: () => void; cancelling: boolean }) {
  const direct = request.requestMode === 'direct';
  const sub = direct
    ? '선생님이 확인하면 알려 드려요'
    : request.contactCount > 0
      ? `병원 ${request.contactCount}곳에 연락했어요${request.expiresAt ? ` · ${formatMeridiemTime(request.expiresAt)}까지 기다려요` : ''}`
      : '가까운 병원을 찾고 있어요';
  return (
    <>
      <View className="mt-4">
        <Mascot />
        <Text className="mt-4 text-center font-noto-bold text-18 text-ink">
          {direct ? '담당 선생님께 요청을 보냈어요' : '가까운 병원에 요청을 보냈어요'}
        </Text>
        <Text className="mt-1 text-center font-noto text-13 text-ink-sub">{sub}</Text>
      </View>
      {request.crisisGuide ? <CrisisGuide /> : null}
      <Stepper current={request.status === 'requested' ? 0 : 1} />
      <Text className="mb-2 mt-6 font-noto text-12 text-ink-muted">요청 내용</Text>
      <Card className="px-4 py-2">
        <InfoRow label="종류" value={REQUEST_TYPE_LABEL[request.requestType]} />
        {request.preferredTime ? <InfoRow label="희망 시간대" value={request.preferredTime} /> : null}
        {request.memo ? <InfoRow label="남긴 말" value={request.memo} /> : null}
        <InfoRow label="보낸 시각" value={formatDateTime(request.createdAt)} />
      </Card>
      <View className="flex-1" />
      <SecondaryButton label="요청 취소하기" onPress={onCancel} loading={cancelling} className="mt-6" />
    </>
  );
}

/** (b) 연결됨 */
function Connected({ request, onCancel, cancelling }: { request: CareRequest; onCancel: () => void; cancelling: boolean }) {
  const hospital = request.hospital;
  return (
    <>
      {request.crisisGuide ? <CrisisGuide /> : null}
      <Stepper current={2} />
      <View className="mt-5 flex-row items-center gap-2 rounded-card bg-mint-bg px-4 py-3">
        <Ionicons name="checkmark" size={20} color={colors['mint-text']} />
        <Text className="font-noto-bold text-15 text-mint-text">병원이 연락 가능해요</Text>
      </View>
      <Card className="mt-3 p-4">
        <View className="flex-row items-center gap-3">
          <IconTile icon="medkit-outline" />
          <View className="flex-1">
            <Text className="font-noto-bold text-15 text-ink">{hospital?.name ?? '연결된 병원'}</Text>
            {hospital?.address ? <Text className="mt-0.5 font-noto text-12 text-ink-sub">{hospital.address}</Text> : null}
          </View>
        </View>
        {hospital?.phone ? (
          <View className="mt-3 flex-row items-center gap-2">
            <Ionicons name="call-outline" size={16} color={colors['ink-sub']} />
            <Text className="font-noto text-14 text-ink">{hospital.phone}</Text>
          </View>
        ) : null}
        <View className="mt-4 flex-row gap-2">
          {hospital?.phone ? (
            <SecondaryButton label="전화하기" onPress={() => void Linking.openURL(`tel:${hospital.phone}`)} className="flex-1" />
          ) : null}
          <PrimaryButton
            label="채팅하기"
            onPress={() => router.push({ pathname: '/care/chat/[id]', params: { id: request.requestId } })}
            className="flex-1"
          />
        </View>
      </Card>
      <Text className="mt-4 text-center font-noto text-13 text-ink-sub">전화나 채팅으로 진료 날짜를 정하면 예약이 확정돼요</Text>
      <Text className="mt-1 text-center font-noto text-13 text-ink-sub">하루 안에 예약이 잡히지 않으면 요청이 마감돼요</Text>
      <View className="flex-1" />
      <SecondaryButton label="요청 취소하기" onPress={onCancel} loading={cancelling} className="mt-6" />
    </>
  );
}

/** 예약 확정 */
function Booked({ request }: { request: LatestCareRequest }) {
  const appointment = request.appointment;
  return (
    <>
      <View className="flex-1 items-center justify-center">
        <Mascot />
        <Text className="mt-4 text-center font-noto-bold text-17 text-ink">진료 예약이 확정됐어요</Text>
        <Text className="mt-1 text-center font-noto text-13 text-ink-sub">
          {[request.hospital?.name, appointment && formatDateTime(appointment.scheduledAt)].filter(Boolean).join(' · ')}
        </Text>
      </View>
      {/* 연결이 끝났으니 진료 요청 화면들을 닫고 홈으로 돌아갈 수 있게 한다 */}
      <View className="flex-row gap-2">
        <SecondaryButton label="홈으로" onPress={() => resetTo('/home')} className="flex-1" />
        {appointment ? (
          <PrimaryButton
            label="예약 보기"
            onPress={() =>
              router.push({ pathname: '/care/confirm/[id]', params: { id: appointment.appointmentId } })
            }
            className="flex-1"
          />
        ) : null}
      </View>
    </>
  );
}

/** (c) 만료·취소 */
function Ended({ message }: { message: string }) {
  return (
    <>
      <View className="flex-1 items-center justify-center">
        <Mascot />
        <Text className="mt-4 text-center font-noto-bold text-17 text-ink">{message}</Text>
      </View>
      <PrimaryButton label="다시 요청하기" onPress={() => router.replace('/care/request')} />
    </>
  );
}

// 화면-25 병원 연락 대기 (S7): 가장 최근 요청(GET /care-requests/me/latest)의 상태대로 보여 준다
export default function CareWaiting() {
  const insets = useSafeAreaInsets();
  const query = useLatestCareRequest();
  const cancel = useCancelCareRequest();

  const confirmCancel = (request: CareRequest) =>
    Alert.alert('요청을 취소할까요?', '연락 중인 병원에도 취소가 전해져요', [
      { text: '아니요', style: 'cancel' },
      {
        text: '취소하기',
        style: 'destructive',
        onPress: () =>
          cancel.mutate(request.requestId, {
            onError: () => {
              Alert.alert('잠시 취소하지 못했어요', '요청 상태가 바뀌었을 수 있어요. 화면을 다시 확인해 주세요');
              void query.refetch();
            },
          }),
      },
    ]);

  const request = query.data;
  const noRequest = (
    <EmptyView message="진행 중인 진료 요청이 없어요" actionLabel="진료 요청하기" onAction={() => router.replace('/care/request')} />
  );
  let body;
  if (query.isPending) body = <LoadingView />;
  else if (query.isError) body = <ErrorView onRetry={() => query.refetch()} />;
  else if (!request) body = noRequest;
  else if (request.status === 'requested' || request.status === 'contacting')
    body = <Contacting request={request} onCancel={() => confirmCancel(request)} cancelling={cancel.isPending} />;
  else if (request.status === 'connected') body = <Connected request={request} onCancel={() => confirmCancel(request)} cancelling={cancel.isPending} />;
  else if (!isRecent(request)) body = noRequest;
  else if (request.status === 'expired') body = <Ended message="이번 요청은 마감됐어요" />;
  else if (request.status === 'cancelled') body = <Ended message="요청을 취소했어요" />;
  else if (request.status === 'booked') body = <Booked request={request} />;
  else
    // 기존 status=crisis 행은 진행 중인 요청이 없는 것처럼 둔다 (12-09부터 새 요청은 crisis가 되지 않는다)
    body = noRequest;

  return (
    <View className="flex-1 bg-app">
      <ScrollView
        contentContainerClassName="grow px-4"
        contentContainerStyle={{ paddingTop: insets.top + layout.screenPaddingTop, paddingBottom: insets.bottom + 24 }}
      >
        <TitleBar title="진료 요청" onPressBack={() => goBack('/home')} />
        {body}
      </ScrollView>
    </View>
  );
}
