import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { ApiError } from '@/apis/client';
import { CARE_MEMO_MAX, type CareRequestType } from '@/apis/careRequest.api';
import { ChipGroup, CheckCircle } from '@/components/common/Chip';
import type { IconName } from '@/components/common/ListRow';
import TextField from '@/components/common/TextField';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

export const PREFERRED_TIMES = [
  { value: '오늘 오전', label: '오늘 오전' },
  { value: '오늘 오후', label: '오늘 오후' },
  { value: '내일', label: '내일' },
  { value: '이번 주', label: '이번 주' },
  { value: '언제든 괜찮아요', label: '언제든 괜찮아요' },
] as const;
export type PreferredTime = (typeof PREFERRED_TIMES)[number]['value'];

const TYPES: { value: CareRequestType; title: string; desc: string; icon: IconName }[] = [
  { value: 'consult', title: '상담', desc: '마음 이야기를 나누고 싶어요', icon: 'heart-outline' },
  { value: 'treatment', title: '진료', desc: '진료·처방이 필요해요', icon: 'medkit-outline' },
];

export interface CareRequestFormValue {
  type: CareRequestType | null;
  time: PreferredTime | null;
  memo: string;
}

interface CareRequestFormProps {
  value: CareRequestFormValue;
  onChange: (value: CareRequestFormValue) => void;
  disabled?: boolean;
  /** 종류와 희망 시간대 사이에 넣을 내용 (S6 의 내 위치) */
  middle?: React.ReactNode;
}

/** 진료 요청 입력 (S6 화면, S11 빠른 진료 요청 시트 공용) */
export default function CareRequestForm({ value, onChange, disabled, middle }: CareRequestFormProps) {
  return (
    <View className={cn('gap-5', disabled && 'opacity-50')} pointerEvents={disabled ? 'none' : 'auto'}>
      <View>
        <Text className="mb-3 font-noto-bold text-15 text-ink">어떤 도움이 필요하세요?</Text>
        <View className="flex-row gap-2.5" accessibilityRole="radiogroup">
          {TYPES.map((t) => {
            const selected = value.type === t.value;
            return (
              <Pressable
                key={t.value}
                accessibilityRole="radio"
                accessibilityLabel={`${t.title}, ${t.desc}`}
                accessibilityState={{ checked: selected }}
                onPress={() => onChange({ ...value, type: t.value })}
                className={cn(
                  'flex-1 rounded-card bg-surface p-4 active:opacity-80',
                  selected ? 'border-2 border-primary bg-selected' : 'border border-line',
                )}
              >
                <View className="flex-row items-start justify-between">
                  <View className="h-10 w-10 items-center justify-center rounded-item bg-selected">
                    <Ionicons name={t.icon} size={20} color={colors.primary} />
                  </View>
                  <CheckCircle checked={selected} size={22} />
                </View>
                <Text className="mt-3 font-noto-bold text-16 text-ink">{t.title}</Text>
                <Text className="mt-1 font-noto text-12 text-ink-sub">{t.desc}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {middle}

      <View>
        <Text className="mb-3 font-noto-bold text-15 text-ink">희망 시간대</Text>
        <ChipGroup options={PREFERRED_TIMES} value={value.time} onChange={(time) => onChange({ ...value, time })} />
      </View>

      <TextField
        label="남기고 싶은 말"
        labelHint="(선택)"
        value={value.memo}
        onChangeText={(memo) => onChange({ ...value, memo })}
        maxLength={CARE_MEMO_MAX}
        multiline
        placeholder="병원에 미리 전하고 싶은 말이 있으면 적어 주세요"
      />
    </View>
  );
}

/** 요청 보내기 실패 안내 (부드러운 존댓말) */
export function careRequestErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 409) return '이미 진행 중인 요청이 있어요. 요청 화면에서 확인해 주세요';
    if (error.status === 403) return '진료 요청에 필요한 동의가 아직 없어요. 동의 후 다시 시도해 주세요';
    if (error.status === 429) return '요청이 많았어요. 잠시 뒤에 다시 보내 주세요';
  }
  return '잠시 요청을 보내지 못했어요. 조금 뒤에 다시 시도해 주세요';
}
