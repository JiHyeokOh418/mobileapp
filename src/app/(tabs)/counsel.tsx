import { router } from 'expo-router';
import { View } from 'react-native';

import CounselHistoryList from '@/components/counsel/CounselHistoryList';
import CounselStatsCard from '@/components/counsel/CounselStatsCard';
import CounselTitleBar from '@/components/counsel/CounselTitleBar';
import OngoingCounselCard from '@/components/counsel/OngoingCounselCard';
import { DEFAULT_CHARACTER_LAYERS } from '@/components/character/characterProfile';
import ScreenContainer from '@/components/layout/ScreenContainer';
import { useCharacter } from '@/hooks/useCharacter';
import { counselHistory, counselStats, ongoingCounsel } from '@/mocks/counsel';

// 화면-05 대화 첫 화면 (AI 상담)
export default function Counsel() {
  const character = useCharacter().data;

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.navigate('/home');
  };

  return (
    <ScreenContainer>
      <CounselTitleBar
        title="AI 상담"
        onPressBack={handleBack}
        // TODO: "새 상담 시작" → 새 상담 생성 후 대화 화면 연결
      />
      <View className="h-3" />
      <OngoingCounselCard
        counsel={ongoingCounsel}
        character={character ?? DEFAULT_CHARACTER_LAYERS}
        // TODO(auth/session): 로그인 연결 후 메인 세션 조회(GET /chat/sessions/main) 결과로
        //  카드 내용과 진입 가능 여부(available) 판단. 지금은 바로 채팅 화면으로 이동
        onPressContinue={() => router.push('/counsel/today')}
      />
      <View className="h-4" />
      <CounselStatsCard stats={counselStats} />
      <View className="h-7" />
      <CounselHistoryList
        items={counselHistory}
        onPressItem={(id) => router.push({ pathname: '/counsel/history/[id]', params: { id } })}
        onPressViewAll={() => router.push('/counsel/history')}
      />
    </ScreenContainer>
  );
}
