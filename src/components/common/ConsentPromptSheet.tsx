import { Alert, Text, View } from 'react-native';

import type { ConsentItemRequest, ConsentStatus } from '@/apis/auth.api';
import { ApiError } from '@/apis/client';
import BottomSheet from '@/components/common/BottomSheet';
import { PrimaryButton, TextButton } from '@/components/common/Buttons';
import { useUpdateConsents } from '@/hooks/useConsents';
import { withLinkedConsents } from '@/lib/consents';
import useConsentPromptStore from '@/stores/useConsentPromptStore';

/** 고른 항목 + 함께 바뀌어야 하는 항목 (같은 항목을 두 번 보내면 서버 400 이라 하나로 모은다) */
function toAgreeRequests(items: ConsentStatus[]): ConsentItemRequest[] {
  const byType = new Map(
    items.flatMap((item) => withLinkedConsents(item.consentType, true)).map((request) => [request.consentType, request]),
  );
  return [...byType.values()];
}

/**
 * 기능별 선택 동의 팝업 (루트 레이아웃에 하나만 둔다).
 * 기능 API 가 403 CONSENT_REQUIRED 를 주면 client.ts 가 useConsentPromptStore 에 항목을 넣어 연다.
 * 동의하면 조회가 다시 불러와지고(useUpdateConsents), 저장·전송 같은 동작은 사용자가 한 번 더 누른다.
 */
export default function ConsentPromptSheet() {
  const items = useConsentPromptStore((state) => state.items);
  const close = useConsentPromptStore((state) => state.close);
  const update = useUpdateConsents();

  const agree = () =>
    update.mutate(toAgreeRequests(items), {
      onSuccess: close,
      onError: (error) =>
        Alert.alert(
          '동의를 저장하지 못했어요',
          error instanceof ApiError && error.status === 400 ? error.detail : '잠시 후 다시 시도해 주세요',
        ),
    });

  return (
    <BottomSheet
      visible={items.length > 0}
      onClose={close}
      title="동의가 필요해요"
      subtitle="이 기능을 쓰려면 아래 항목에 동의해 주세요. 동의한 뒤 방금 하던 것을 다시 해 주세요."
    >
      <View className="mt-4 gap-2">
        {items.map((item) => (
          <View key={item.consentType} className="rounded-card border border-line bg-fill px-4 py-3">
            <Text className="font-noto-medium text-15 text-ink">{item.title}</Text>
            {item.isSensitive ? <Text className="mt-0.5 font-noto text-12 text-ink-muted">민감정보</Text> : null}
          </View>
        ))}
      </View>
      <PrimaryButton label="동의하기" onPress={agree} loading={update.isPending} className="mt-6" />
      <TextButton label="다음에 할게요" onPress={close} disabled={update.isPending} className="mt-2" />
    </BottomSheet>
  );
}
