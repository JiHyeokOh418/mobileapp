import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import WeatherPicker from '@/components/mypage/WeatherPicker';
import { cn } from '@/lib/utils';
import { emotions, MOOD_NOTE_MAX, type Emotion, type WeatherId } from '@/constants/mypage';
import { colors } from '@/theme';

/** 디자인 배치: 1줄 4개 / 2줄 4개 / 3줄 2개 */
const EMOTION_ROWS = [emotions.slice(0, 4), emotions.slice(4, 8), emotions.slice(8)];

/** 시트에서 고르는 값 (서버 moodScore·moodTag·memo 로 바꿔 저장) */
export interface MoodDraft {
  weather: WeatherId;
  emotion: Emotion | null;
  note: string;
}

interface MoodRecordSheetProps {
  visible: boolean;
  /** 기본 '오늘 마음 기록' */
  title?: string;
  dateLabel: string;
  /** 시트를 열 때 채워 둘 값 (05·06 에서 누른 날씨, 기존 기록) */
  initial: Partial<MoodDraft> | null;
  /** 받을 포인트 (이미 받았거나 모르면 null → 버튼에 표시 안 함) */
  rewardPoint?: number | null;
  /** 저장 중이면 버튼을 막는다 */
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (record: MoodDraft) => void;
}

/** 07 오늘 마음 기록 바텀시트. 열릴 때마다 본문을 새로 마운트해 initial 값으로 채운다 */
export default function MoodRecordSheet({ visible, ...props }: MoodRecordSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={props.onClose} statusBarTranslucent>
      {visible && <SheetBody {...props} />}
    </Modal>
  );
}

function SheetBody({
  title = '오늘 마음 기록',
  dateLabel,
  initial,
  rewardPoint = null,
  submitting = false,
  onClose,
  onSubmit,
}: Omit<MoodRecordSheetProps, 'visible'>) {
  const insets = useSafeAreaInsets();
  const [weather, setWeather] = useState<WeatherId | null>(initial?.weather ?? null);
  const [emotion, setEmotion] = useState<Emotion | null>(initial?.emotion ?? null);
  const [note, setNote] = useState(initial?.note ?? '');
  const [slide] = useState(() => new Animated.Value(1));

  // 아래에서 올라오는 등장 애니메이션
  useEffect(() => {
    Animated.timing(slide, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [slide]);

  const submit = () => {
    if (!weather || submitting) return;
    onSubmit({ weather, emotion, note: note.trim() });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 justify-end">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="닫기"
        onPress={onClose}
        className="absolute inset-0 bg-ink/40"
      />

      {/* Animated.View 에는 className 이 적용되지 않아 애니메이션만 맡기고 모양은 안쪽 View 에 준다 */}
      <Animated.View
        style={{
          maxHeight: '90%',
          transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 600] }) }],
        }}
      >
        <View className="flex-shrink rounded-t-sheet bg-surface ios:shadow-sheet android:elevation-sheet">
          <View className="h-5 items-center justify-center">
            <View className="h-1 w-10 rounded-full bg-sheet-handle" />
          </View>

          <ScrollView
            contentContainerClassName="px-4"
            contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="flex-row items-center justify-between">
              <Text className="font-noto-bold text-17 text-ink" accessibilityRole="header">
                {title}
              </Text>
              <Text className="font-noto text-13 text-ink-sub">{dateLabel}</Text>
            </View>

            <Text className="mt-5 font-noto-medium text-15 text-ink">오늘 마음 날씨는 어땠나요?</Text>
            <View className="mt-3">
              <WeatherPicker value={weather} onChange={setWeather} />
            </View>

            <Text className="mt-[18px] font-noto-medium text-15 text-ink">
              어떤 마음에 가까웠나요? <Text className="font-noto text-12 text-ink-sub">하나만 · 안 골라도 돼요</Text>
            </Text>
            <View className="mt-3 gap-[13px]" accessibilityRole="radiogroup">
              {EMOTION_ROWS.map((row, i) => (
                <View key={i} className="flex-row gap-4">
                  {row.map((e) => {
                    const selected = emotion === e;
                    return (
                      <Pressable
                        key={e}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected }}
                        // 한 번 더 누르면 선택 해제 (안 골라도 됨)
                        onPress={() => setEmotion(selected ? null : e)}
                        className={cn(
                          'h-[38px] min-w-14 items-center justify-center rounded-full border px-3.5',
                          selected
                            ? 'border-accent-blue bg-primary'
                            : 'border-divider bg-surface ios:shadow-card android:elevation-card',
                        )}
                      >
                        <Text
                          className={cn('text-15', selected ? 'font-noto-bold text-on-primary' : 'font-noto text-ink')}
                        >
                          {e}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>

            <Text className="mt-[22px] font-noto-bold text-15 text-ink">
              한 줄 남기기 <Text className="font-noto text-12 text-ink-sub">쓰고 싶을 때만요</Text>
            </Text>
            <View className="mt-3 h-[79px] justify-between rounded-card border border-divider bg-app px-4 pb-2.5 pt-3.5">
              <TextInput
                value={note}
                onChangeText={setNote}
                maxLength={MOOD_NOTE_MAX}
                placeholder="오늘 마음을 한 줄로 남겨 보세요"
                placeholderTextColor={colors['ink-faint']}
                accessibilityLabel="한 줄 남기기"
                className="font-noto text-15 text-ink"
              />
              <Text className="self-end font-noto text-12 text-ink-muted">
                {note.length}/{MOOD_NOTE_MAX}
              </Text>
            </View>

            <View className="mt-[18px] flex-row items-center gap-2">
              <Ionicons name="lock-closed-outline" size={16} color={colors['ink-sub']} />
              <Text className="flex-1 font-noto text-12 text-ink-sub">
                선생님께는 공유에 동의한 기록만 요약해서 전해져요
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !weather || submitting }}
              disabled={!weather || submitting}
              onPress={submit}
              className={cn(
                'mt-4 h-[52px] items-center justify-center rounded-card border border-accent-blue bg-primary active:opacity-80',
                (!weather || submitting) && 'opacity-40',
              )}
            >
              <Text className="font-noto-bold text-15 text-on-primary">{rewardPoint ? `기록하기 · +${rewardPoint}P` : '기록하기'}</Text>
            </Pressable>
          </ScrollView>
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}
