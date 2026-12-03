import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text } from 'react-native';

import type { ConsentStatus } from '@/apis/auth.api';
import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface TermCheckRowProps {
  term: ConsentStatus;
  checked: boolean;
  onToggle: () => void;
  onPressDetail?: () => void;
}

/** 동의 항목 한 줄 (높이 48): 체크 + [필수]/[선택] + 제목 + "보기" */
export default function TermCheckRow({ term, checked, onToggle, onPressDetail }: TermCheckRowProps) {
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
        <Text className={cn('font-noto-medium', term.isRequired ? 'text-primary' : 'text-ink-hint')}>[{tag}] </Text>
        {term.title}
      </Text>
      {/* 약관 전문 "보기" (TODO: 전문 화면 연결 전까지 onPressDetail 없음) */}
      <Pressable accessibilityRole="button" accessibilityLabel={`${term.title} 보기`} onPress={onPressDetail} hitSlop={8}>
        <Text className="font-noto text-13 text-ink-hint underline">보기</Text>
      </Pressable>
    </Pressable>
  );
}
