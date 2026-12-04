import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { AppNotification } from '@/apis/notification.api';
import NotificationRow from '@/components/notification/NotificationRow';
import { colors, layout } from '@/theme';

/** 인사 영역(GreetingHeader) 높이 + 종 버튼과 카드 사이 간격 */
const HEADER_HEIGHT = 48;
const GAP = 8;

interface NotificationPopoverProps {
  visible: boolean;
  /** 맨 위에 보여 줄 최신 알림. 없으면 '새 알림이 없어요' */
  latest: AppNotification | null;
  onClose: () => void;
  onPressNotification: (notification: AppNotification) => void;
  onPressViewAll: () => void;
}

/**
 * 홈 종 버튼 아래 알림 팝오버 (화면-03).
 * 최신 알림 1건 + '알림 전체 보기'. 바깥을 누르거나 뒤로 가기를 누르면 닫힌다.
 */
export default function NotificationPopover({
  visible,
  latest,
  onClose,
  onPressNotification,
  onPressViewAll,
}: NotificationPopoverProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable accessibilityLabel="알림 닫기" onPress={onClose} className="flex-1">
        {/* 카드 안을 눌러도 바깥 닫기가 실행되지 않도록 카드는 따로 Pressable 로 감싼다 */}
        <Pressable
          onPress={() => {}}
          className="absolute left-4 right-4 overflow-hidden rounded-card-lg border border-line bg-surface ios:shadow-card android:elevation-card"
          // 상태바 인셋은 기기마다 달라 className 으로 줄 수 없음
          style={{ top: insets.top + layout.screenPaddingTop + HEADER_HEIGHT + GAP }}
        >
          {latest ? (
            <NotificationRow notification={latest} onPress={onPressNotification} />
          ) : (
            <View className="h-[76px] items-center justify-center">
              <Text className="font-noto text-14 text-ink-sub">새 알림이 없어요</Text>
            </View>
          )}
          <View className="h-px bg-line" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="알림 전체 보기"
            onPress={onPressViewAll}
            className="h-[52px] flex-row items-center justify-center gap-0.5 active:opacity-70"
          >
            <Text className="font-noto-medium text-14 text-primary">알림 전체 보기</Text>
            <Ionicons name="chevron-forward" size={14} color={colors.primary} />
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
