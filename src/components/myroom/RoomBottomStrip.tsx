import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * 마이룸 맨 아래 비워 두는 높이 (탭바가 없어서 홈 표시줄 자리만큼).
 * 방 장면·가구 배치 화면이 같은 값으로 바닥 위치를 맞춘다.
 */
export function useRoomBottomInset() {
  return useSafeAreaInsets().bottom;
}

/** 마이룸 맨 아래 홈 표시줄 자리를 나무판 색으로 채운다 (나무판이 화면 끝까지 이어져 보이게) */
export default function RoomBottomStrip() {
  const height = useRoomBottomInset();

  return (
    <View
      pointerEvents="none"
      className="absolute inset-x-0 bottom-0 bg-room-wood-bottom"
      // 하단 인셋은 기기마다 달라 className 으로 줄 수 없음
      style={{ height }}
    />
  );
}
