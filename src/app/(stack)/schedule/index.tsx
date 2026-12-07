import { router } from 'expo-router';

import { EmptyView } from '@/components/common/StateView';
import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import { goBack } from '@/lib/navigation';

// 화면-20 일정: 디자인(E1)이 아직 없어 "준비 중" 상태만 보여 준다 (막다른 화면이 되지 않게 뒤로 가기 유지).
// 지금은 일정을 캘린더에서 본다
export default function ScheduleComingSoon() {
  return (
    <ScreenContainer>
      <TitleBar title="일정" onPressBack={() => goBack()} />
      <EmptyView
        message={'일정 화면은 준비 중이에요\n지금은 캘린더에서 일정을 볼 수 있어요'}
        actionLabel="캘린더 보기"
        onAction={() => router.replace('/record/calendar')}
      />
    </ScreenContainer>
  );
}
