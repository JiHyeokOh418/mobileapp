import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import type { LinkedDoctor } from '@/apis/mypage.api';
import BottomSheet from '@/components/common/BottomSheet';
import { PrimaryButton } from '@/components/common/Buttons';
import ListRow, { Card } from '@/components/common/ListRow';
import { EmptyView, ErrorView, LoadingView } from '@/components/common/StateView';
import CareRequestForm, { careRequestErrorMessage, type CareRequestFormValue } from '@/components/care/CareRequestForm';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import { useCreateCareRequest } from '@/hooks/useCareRequest';
import { useProfile } from '@/hooks/useMypage';
import { goBack } from '@/lib/navigation';
import { formatDateTime, toDate, toDateKey } from '@/lib/time';
import { colors } from '@/theme';

/** 담당 시작일부터 오늘까지 (시작일 = 1일째) */
function daysTogether(startedAt: string) {
  const start = toDate(toDateKey(startedAt));
  const today = toDate(toDateKey(new Date()));
  return Math.round((today.getTime() - start.getTime()) / 86_400_000) + 1;
}

const doctorLabel = (d: LinkedDoctor) => `${d.name} 선생님`;

function QuickRequestSheet({ doctor, visible, onClose }: { doctor: LinkedDoctor; visible: boolean; onClose: () => void }) {
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="빠른 진료 요청"
      subtitle={[doctorLabel(doctor), doctor.hospitalName].filter(Boolean).join(' · ')}
    >
      <QuickRequestForm onClose={onClose} />
    </BottomSheet>
  );
}

function QuickRequestForm({ onClose }: { onClose: () => void }) {
  const { direct } = useCreateCareRequest();
  const [form, setForm] = useState<CareRequestFormValue>({ type: null, time: null, memo: '' });
  const submit = () => {
    if (!form.type) return;
    direct.mutate(
      { requestType: form.type, preferredTime: form.time ?? undefined, memo: form.memo.trim() || undefined },
      {
        // TODO(crisis): 응답 status 가 crisis 여도 대기 화면에서 "진행 중인 진료 요청이 없어요"로 보인다 (팀 결정 전까지 보류)
        onSuccess: () => {
          onClose();
          router.push('/care/waiting');
        },
      },
    );
  };
  return (
    <View className="mt-4 gap-4">
      {/* 위치 없이 담당 선생님께만 요청 */}
      <CareRequestForm value={form} onChange={setForm} />
      {direct.isError ? <Text className="font-noto text-13 text-danger">{careRequestErrorMessage(direct.error)}</Text> : null}
      <PrimaryButton label="요청 보내기" onPress={submit} disabled={!form.type} loading={direct.isPending} />
    </View>
  );
}

/**
 * 화면-29 내 담당 의사 (S11). 명세 미정(결정-49): 진입은 마이페이지 바로가기 '진료 연결'.
 * 담당 의사는 1명이라 linkedDoctors 의 첫 번째를 쓴다.
 */
export default function MyDoctor() {
  const profile = useProfile();
  const [sheetOpen, setSheetOpen] = useState(false);
  const doctor = profile.data?.linkedDoctors[0];

  let body;
  if (profile.isPending) body = <LoadingView />;
  else if (profile.isError) body = <ErrorView onRetry={() => profile.refetch()} />;
  else if (!doctor)
    body = (
      <View className="flex-1 justify-center">
        <EmptyView message="아직 담당 선생님이 없어요" />
        <PrimaryButton label="가까운 마음 병원 찾기" onPress={() => router.push('/care/hospitals')} className="mb-6" />
      </View>
    );
  else
    body = (
      <>
        <Card className="mt-4 p-4">
          <View className="flex-row items-center gap-3">
            <View className="h-12 w-12 items-center justify-center rounded-full bg-selected">
              <Ionicons name="person-outline" size={24} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="font-noto-bold text-17 text-ink">{doctorLabel(doctor)}</Text>
              {doctor.hospitalName ? <Text className="mt-0.5 font-noto text-12 text-ink-sub">{doctor.hospitalName}</Text> : null}
            </View>
            <View className="rounded-full bg-mint-bg px-2.5 py-1">
              <Text className="font-noto-medium text-12 text-mint-text">함께한 지 {daysTogether(doctor.startedAt)}일째</Text>
            </View>
          </View>
          {doctor.nextAppointmentAt ? (
            <View className="mt-4 flex-row items-center gap-2 border-t border-line pt-3">
              <Ionicons name="calendar-outline" size={16} color={colors.primary} />
              <Text className="font-noto text-14 text-ink">다음 진료 · {formatDateTime(doctor.nextAppointmentAt)}</Text>
            </View>
          ) : null}
        </Card>
        <PrimaryButton label="빠른 진료 요청" onPress={() => setSheetOpen(true)} className="mt-4" />
        <Text className="mt-2 text-center font-noto text-12 text-ink-sub">주변 병원 연락 없이 담당 선생님께 바로 요청해요</Text>
        <Card className="mt-4">
          <ListRow icon="location-outline" title="다른 병원 찾기" onPress={() => router.push('/care/request')} />
        </Card>
        <QuickRequestSheet doctor={doctor} visible={sheetOpen} onClose={() => setSheetOpen(false)} />
      </>
    );

  return (
    <ScreenContainer>
      <TitleBar title="내 담당 의사" onPressBack={() => goBack('/mypage')} />
      {body}
    </ScreenContainer>
  );
}
