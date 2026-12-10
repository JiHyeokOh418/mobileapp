import { Text, View } from 'react-native';

import type { ConsentStatus, ConsentType } from '@/apis/auth.api';
import { cn } from '@/lib/utils';

import TermCheckRow from './TermCheckRow';

interface TermGroupCardProps {
  /** 필수 묶음인지 (제목·동의 개수 표시가 달라진다) */
  required: boolean;
  terms: ConsentStatus[];
  checked: ReadonlySet<ConsentType>;
  onToggle: (type: ConsentType) => void;
}

/**
 * 약관 동의 묶음 카드: 필수 / 선택을 카드로 나눠 보여 준다.
 * - 필수: 오른쪽 위에 동의한 개수 (다 동의하면 파란색)
 * - 선택: 제목 아래에 동의하지 않아도 이용할 수 있다는 안내
 */
export default function TermGroupCard({ required, terms, checked, onToggle }: TermGroupCardProps) {
  const agreedCount = terms.filter((term) => checked.has(term.consentType)).length;
  const isDone = agreedCount === terms.length;

  return (
    <View className="rounded-card border border-input-line bg-surface px-4 pb-1 pt-3.5">
      <View className="flex-row items-center justify-between">
        <Text className={cn('font-noto-bold text-14', required ? 'text-primary' : 'text-ink-sub')}>
          {required ? '필수' : '선택'}
        </Text>
        {required && (
          <Text className={cn('font-noto-medium text-12', isDone ? 'text-primary' : 'text-ink-hint')}>
            {terms.length}개 중 {agreedCount}개 동의
          </Text>
        )}
      </View>
      {!required && (
        <Text className="mt-0.5 font-noto text-12 text-ink-hint">동의하지 않아도 서비스를 이용할 수 있어요</Text>
      )}

      <View className="mt-1">
        {terms.map((term) => (
          <TermCheckRow
            key={term.consentType}
            term={term}
            checked={checked.has(term.consentType)}
            onToggle={() => onToggle(term.consentType)}
          />
        ))}
      </View>
    </View>
  );
}
