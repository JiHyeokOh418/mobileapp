import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import useTabBarStore from '@/stores/useTabBarStore';

/** 손잡이 칸 최소 높이 (하단 인셋이 없는 기기에서도 누를 자리를 남긴다) */
const HANDLE_MIN_HEIGHT = 20;

/**
 * 마이룸 맨 아래 비워 두는 높이 (탭바를 숨기는 대신 손잡이 칸만 남긴다).
 * 방 장면·가구 배치 화면이 같은 값으로 바닥 위치를 맞춘다.
 */
export function useRoomBottomInset() {
  return Math.max(useSafeAreaInsets().bottom, HANDLE_MIN_HEIGHT);
}

/**
 * 마이룸 맨 아래 나무판 손잡이: 누르면 숨겨 둔 탭바를 꺼낸다 (BottomTabBar 가 잠시 뒤 다시 숨긴다).
 * iOS 홈 표시줄 자리라 밀어 올리기는 시스템 제스처와 겹쳐서, 누르기로 연다.
 */
export default function RoomTabBarHandle() {
  const height = useRoomBottomInset();
  const reveal = useTabBarStore((s) => s.reveal);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="메뉴 열기"
      accessibilityHint="홈·대화·기록 탭으로 이동하는 메뉴가 나와요"
      onPress={reveal}
      hitSlop={{ top: 12 }}
      className="absolute inset-x-0 bottom-0 items-center justify-center bg-room-wood-bottom"
      // 하단 인셋은 기기마다 달라 className 으로 줄 수 없음
      style={{ height }}
    >
      <View className="h-1.5 w-12 rounded-full bg-white/60" />
    </Pressable>
  );
}
