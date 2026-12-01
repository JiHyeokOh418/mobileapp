import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors } from '@/theme';

interface AuthTextFieldProps extends Pick<
  TextInputProps,
  'value' | 'onChangeText' | 'placeholder' | 'keyboardType' | 'autoCapitalize' | 'autoComplete' | 'textContentType'
> {
  label: string;
  /** true 면 입력값을 가리고 오른쪽에 보기/숨기기 버튼을 둔다 */
  secure?: boolean;
}

/** 라벨 + 입력칸(높이 52, 둥근 보더) */
export default function AuthTextField({ label, secure = false, ...inputProps }: AuthTextFieldProps) {
  const [isHidden, setIsHidden] = useState(secure);

  return (
    <View className="gap-2">
      <Text className="font-noto-bold text-14 text-ink">{label}</Text>
      <View className="h-[52px] flex-row items-center rounded-card border border-input-line bg-surface px-4">
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          secureTextEntry={isHidden}
          placeholderTextColor={colors['ink-hint']}
          className="flex-1 py-0 font-noto text-16 text-ink"
        />
        {secure && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isHidden ? '비밀번호 보기' : '비밀번호 숨기기'}
            onPress={() => setIsHidden((prev) => !prev)}
            hitSlop={8}
            className="ml-2"
          >
            <Ionicons name={isHidden ? 'eye-outline' : 'eye-off-outline'} size={22} color={colors['ink-hint']} />
          </Pressable>
        )}
      </View>
    </View>
  );
}
