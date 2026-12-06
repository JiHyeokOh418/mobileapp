import { Text, TextInput, View } from 'react-native';

import { cn } from '@/lib/utils';
import { colors } from '@/theme';

interface TextFieldProps {
  label: string;
  /** 제목 옆 파란 * */
  required?: boolean;
  /** 라벨 옆 회색 글자 (예: "(선택)") */
  labelHint?: string;
  value: string;
  onChangeText: (text: string) => void;
  maxLength: number;
  placeholder?: string;
  multiline?: boolean;
  editable?: boolean;
}

/** 입력칸 + 오른쪽 아래 글자 수 "0/255" */
export default function TextField({
  label,
  required,
  labelHint,
  value,
  onChangeText,
  maxLength,
  placeholder,
  multiline,
  editable = true,
}: TextFieldProps) {
  return (
    <View>
      <Text className="mb-2 font-noto-medium text-14 text-ink">
        {label}
        {required ? <Text className="text-primary"> *</Text> : null}
        {labelHint ? <Text className="font-noto text-12 text-ink-muted"> {labelHint}</Text> : null}
      </Text>
      {/* Android TextInput 에 줄 간격(text-15)을 주면 글자가 잘려서, 상자는 바깥 View 가 맡는다 */}
      <View
        className={cn(
          'rounded-card border border-divider bg-surface px-4',
          multiline ? 'min-h-[80px] py-3' : 'h-[48px] justify-center',
          !editable && 'opacity-50',
        )}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          maxLength={maxLength}
          placeholder={placeholder}
          placeholderTextColor={colors['ink-faint']}
          multiline={multiline}
          editable={editable}
          textAlignVertical={multiline ? 'top' : 'center'}
          accessibilityLabel={label}
          className="p-0 font-noto text-ink"
          style={{ fontSize: 15 }}
        />
      </View>
      <Text className="mt-1 text-right font-noto text-12 text-ink-faint">
        {value.length}/{maxLength}
      </Text>
    </View>
  );
}
