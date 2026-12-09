import { Fragment, type ReactNode } from 'react';
import { Alert, Text, View } from 'react-native';

import type { ConsentStatus, ConsentType } from '@/apis/auth.api';
import { ApiError } from '@/apis/client';
import { Card, SectionLabel } from '@/components/common/ListRow';
import { ErrorView, LoadingView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import Toggle from '@/components/mypage/Toggle';
import { useMyConsents, useUpdateConsents } from '@/hooks/useConsents';
import { withLinkedConsents } from '@/lib/consents';
import { goBack } from '@/lib/navigation';

function ConsentLine({ item, right }: { item: ConsentStatus; right: ReactNode }) {
  return (
    <View className="min-h-[60px] flex-row items-center gap-3 px-4 py-3">
      <View className="flex-1">
        <Text className="font-noto-medium text-15 text-ink">{item.title}</Text>
        {item.isSensitive ? <Text className="mt-0.5 font-noto text-12 text-ink-muted">민감정보</Text> : null}
      </View>
      {right}
    </View>
  );
}

// 약관·개인정보 동의 관리 (GET·POST /consents/me)
// 진입: 설정 > 약관·개인정보 동의 관리, 주변 병원 지도의 위치정보 동의 안내
// 필수 동의는 철회할 수 없어(서버 400) 상태만 보여 주고, 선택 동의는 토글로 바꾼다
export default function ConsentSettings() {
  const consents = useMyConsents();
  const update = useUpdateConsents();

  const changeConsent = (consentType: ConsentType, agreed: boolean) =>
    update.mutate(withLinkedConsents(consentType, agreed), {
      onError: (error) =>
        Alert.alert(
          '잠시 바꾸지 못했어요',
          error instanceof ApiError && error.status === 400 ? error.detail : '조금 뒤에 다시 시도해 주세요',
        ),
    });

  let body;
  if (consents.isPending) body = <LoadingView />;
  else if (consents.isError) body = <ErrorView onRetry={() => consents.refetch()} />;
  else
    body = [
      { title: '필수 동의', items: consents.data.items.filter((item) => item.isRequired) },
      { title: '선택 동의', items: consents.data.items.filter((item) => !item.isRequired) },
    ].map((group) => (
      <Fragment key={group.title}>
        <SectionLabel title={group.title} />
        <Card>
          {group.items.map((item, i) => (
            <Fragment key={item.consentType}>
              {i > 0 && <View className="mx-4 h-px bg-line" />}
              <ConsentLine
                item={item}
                right={
                  item.isRequired ? (
                    <Text className="font-noto text-13 text-ink-muted">{item.agreed ? '동의함' : '동의 필요'}</Text>
                  ) : (
                    <Toggle
                      value={item.agreed}
                      onValueChange={(agreed) => changeConsent(item.consentType, agreed)}
                      disabled={update.isPending}
                      accessibilityLabel={item.title}
                    />
                  )
                }
              />
            </Fragment>
          ))}
        </Card>
      </Fragment>
    ));

  return (
    <ScreenContainer>
      <TitleBar title="약관·개인정보 동의 관리" onPressBack={() => goBack('/settings')} />
      {body}
    </ScreenContainer>
  );
}
