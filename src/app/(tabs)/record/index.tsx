import { router } from 'expo-router';
import { View } from 'react-native';

import ScreenContainer from '@/components/layout/ScreenContainer';
import TitleBar from '@/components/layout/TitleBar';
import RecordMenuCard from '@/components/record/RecordMenuCard';
import { recordMenus } from '@/constants/record';

// 화면-08 기록 탭: 일기 / 캘린더 메뉴 카드
export default function Record() {
  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.navigate('/home');
  };

  return (
    <ScreenContainer>
      <TitleBar title="기록" onPressBack={handleBack} />
      <View className="mt-3 gap-3">
        {recordMenus.map((menu) => (
          <RecordMenuCard key={menu.id} menu={menu} onPress={() => router.push(menu.href)} />
        ))}
      </View>
    </ScreenContainer>
  );
}
