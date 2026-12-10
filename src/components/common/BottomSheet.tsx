import { useEffect, useState, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** 시트가 화면 밖으로 내려가는 거리 (열릴 때 올라오는 거리와 같다) */
const SHEET_OFFSET = 600;
/** 손잡이를 이만큼(px) 끌어내리거나, 이 속도보다 빠르게 내리면 닫는다 */
const CLOSE_DISTANCE = 80;
const CLOSE_VELOCITY = 0.8;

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
 * 위쪽 손잡이를 아래로 끌어내리면 닫힌다 (덜 내리면 제자리로 돌아온다).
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
  /** 손잡이를 끌어내린 거리 (0 이상) */
  const [drag] = useState(() => new Animated.Value(0));
  // PanResponder 는 한 번만 만들므로, 끌어서 닫으면 상태만 바꾸고 onClose 는 아래 effect 가 부른다 (늘 최신 onClose)
  const [draggedClose, setDraggedClose] = useState(false);
  useEffect(() => {
    if (draggedClose) onClose();
  }, [draggedClose, onClose]);

  useEffect(() => {
    Animated.timing(slide, { toValue: 0, duration: 250, useNativeDriver: true }).start();
  }, [slide]);

  const [handlePan] = useState(() => {
    const springBack = () => Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start();
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => drag.setValue(Math.max(0, gesture.dy)),
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy > CLOSE_DISTANCE || gesture.vy > CLOSE_VELOCITY) {
          Animated.timing(drag, { toValue: SHEET_OFFSET, duration: 200, useNativeDriver: true }).start(() =>
            setDraggedClose(true),
          );
        } else {
          springBack();
        }
      },
      onPanResponderTerminate: springBack,
    });
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 justify-end">
      <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={onClose} className="absolute inset-0 bg-black/45" />
      <Animated.View
        style={{
          maxHeight: '92%',
          transform: [
            { translateY: Animated.add(slide.interpolate({ inputRange: [0, 1], outputRange: [0, SHEET_OFFSET] }), drag) },
          ],
        }}
      >
        <View className="flex-shrink rounded-t-sheet bg-surface">
          {/* 손잡이: 위아래로 넉넉한 칸을 잡아 끌기 쉽게 한다 */}
          <View {...handlePan.panHandlers} className="h-7 items-center justify-center">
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
