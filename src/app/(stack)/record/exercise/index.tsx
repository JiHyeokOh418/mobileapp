import { EmptyView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import { goBack } from '@/lib/navigation';

// 화면-11 운동 기록: 백엔드 API 가 없어 "준비 중" 상태만 보여 준다 (막다른 화면이 되지 않게 뒤로 가기 유지).
// 디자인은 reference 의 모바일_남은화면_클로드디자인_프롬프트_2026-12-07.md (E2). API 가 생기면 구현한다
export default function ExerciseComingSoon() {
  return (
    <ScreenContainer>
      <TitleBar title="운동 기록" onPressBack={() => goBack()} />
      <EmptyView message={'운동 기록은 준비 중이에요\n기능이 생기면 여기서 남길 수 있어요'} />
    </ScreenContainer>
  );
}
