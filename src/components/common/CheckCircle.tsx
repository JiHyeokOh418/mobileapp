import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

/** 완료 표시 동그라미 체크 (24×24). 완료면 채운 원 + 흰 체크, 아니면 회색 테두리 + 회색 체크 */
export default function CheckCircle({ checked }: { checked: boolean }) {
  return (
    <View
      className={cn('h-6 w-6 items-center justify-center rounded-full', checked ? 'bg-done' : 'border-[1.5px] border-unchecked')}
    >
      <Ionicons name="checkmark" size={15} color={checked ? colors['on-primary'] : colors.unchecked} />
    </View>
  );
}
