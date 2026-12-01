import { router } from 'expo-router';
import { View } from 'react-native';

import CounselHistoryList from '@/components/counsel/CounselHistoryList';
import CounselStatsCard from '@/components/counsel/CounselStatsCard';
import CounselTitleBar from '@/components/counsel/CounselTitleBar';
import OngoingCounselCard from '@/components/counsel/OngoingCounselCard';
import ScreenContainer from '@/components/layout/ScreenContainer';
import { counselHistory, counselStats, ongoingCounsel } from '@/mocks/counsel';
import { MASCOT_SOURCE } from '@/mocks/home';

// 화면-05 대화 첫 화면 (AI 상담)
export default function Counsel() {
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
        mascotSource={MASCOT_SOURCE}
        // TODO: "이어서 대화하기" CTA → 진행 중인 상담 대화 화면 연결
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
