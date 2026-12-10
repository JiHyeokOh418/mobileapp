import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text } from 'react-native';

import type { ConsentStatus } from '@/apis/auth.api';
import { colors } from '@/theme';

interface TermCheckRowProps {
  term: ConsentStatus;
  checked: boolean;
  onToggle: () => void;
}

/** 동의 항목 한 줄 (높이 48): 체크 + 제목. 필수/선택은 묶음 카드(TermGroupCard)가 보여 주고, 화면 읽기에는 함께 읽어 준다 */
export default function TermCheckRow({ term, checked, onToggle }: TermCheckRowProps) {
  const tag = term.isRequired ? '필수' : '선택';

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={`[${tag}] ${term.title}`}
      onPress={onToggle}
      className="h-12 flex-row items-center gap-3 active:opacity-70"
    >
      <Ionicons
        name={checked ? 'checkmark-circle' : 'checkmark-circle-outline'}
        size={24}
        color={checked ? colors.primary : colors.unchecked}
      />
      <Text className="flex-1 font-noto text-15 text-ink" numberOfLines={1}>
        {term.title}
      </Text>
    </Pressable>
  );
}
