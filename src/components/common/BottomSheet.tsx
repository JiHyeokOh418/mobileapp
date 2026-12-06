import { useEffect, useState, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  /** 제목 아래 보조 줄 */
  subtitle?: string;
  children: ReactNode;
}

/**
 * 공통 바텀시트 (MoodRecordSheet 와 같은 Modal + Animated 방식).
 * 열릴 때마다 children 을 새로 마운트하므로, 입력 상태는 children 안에 두면 매번 초기화된다.
 */
export default function BottomSheet({ visible, ...props }: BottomSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={props.onClose} statusBarTranslucent>
      {visible && <SheetBody {...props} />}
    </Modal>
  );
}

function SheetBody({ onClose, title, subtitle, children }: Omit<BottomSheetProps, 'visible'>) {
  const insets = useSafeAreaInsets();
  const [slide] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.timing(slide, { toValue: 0, duration: 250, useNativeDriver: true }).start();
  }, [slide]);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 justify-end">
      <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={onClose} className="absolute inset-0 bg-black/45" />
      <Animated.View
        style={{
          maxHeight: '92%',
          transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 600] }) }],
        }}
      >
        <View className="flex-shrink rounded-t-sheet bg-surface">
          <View className="h-5 items-center justify-center">
            <View className="h-1 w-9 rounded-full bg-sheet-handle" />
          </View>
          <ScrollView
            contentContainerClassName="px-4"
            contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {title ? (
              <Text className="mt-1 font-noto-bold text-17 text-ink" accessibilityRole="header">
                {title}
              </Text>
            ) : null}
            {subtitle ? <Text className="mt-1 font-noto text-13 text-ink-sub">{subtitle}</Text> : null}
            {children}
          </ScrollView>
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}
