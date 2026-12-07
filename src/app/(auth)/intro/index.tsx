import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, View, useWindowDimensions, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import AuthLoginLink from '@/components/auth/AuthLoginLink';
import AuthPrimaryButton from '@/components/auth/AuthPrimaryButton';
import AuthScreenContainer from '@/components/auth/AuthScreenContainer';
import OnboardingFeatures from '@/components/auth/OnboardingFeatures';
import OnboardingGrowth from '@/components/auth/OnboardingGrowth';
import OnboardingWelcome from '@/components/auth/OnboardingWelcome';
import PageDots from '@/components/auth/PageDots';
import { ONBOARDING_PAGE_COUNT } from '@/constants/auth';

const PAGES = Array.from({ length: ONBOARDING_PAGE_COUNT }, (_, index) => index);

// 화면-01 인트로(서비스 소개)
export default function Intro() {
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<number>>(null);
  const [pageIndex, setPageIndex] = useState(0);
  // 가로 FlatList 의 각 페이지가 세로로 꽉 차도록 리스트 높이를 측정해서 쓴다
  const [pageHeight, setPageHeight] = useState(0);

  const isLastPage = pageIndex === ONBOARDING_PAGE_COUNT - 1;

  const goToLogin = () => router.replace('/login');

  const onPressNext = () => {
    // 소셜 로그인 한 번으로 가입·로그인이 함께 되므로 로그인 화면으로 (온보딩으로 뒤로 가지 않게 replace)
    if (isLastPage) {
      goToLogin();
      return;
    }
    listRef.current?.scrollToIndex({ index: pageIndex + 1, animated: true });
    setPageIndex(pageIndex + 1);
  };

  const onMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setPageIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  const onListLayout = (event: LayoutChangeEvent) => {
    setPageHeight(Math.round(event.nativeEvent.layout.height));
  };

  const renderPage = (index: number) => {
    if (index === 0) return <OnboardingWelcome onPressSkip={goToLogin} />;
    if (index === 1) return <OnboardingFeatures onPressSkip={goToLogin} />;
    return <OnboardingGrowth />;
  };

  return (
    <AuthScreenContainer
      contentClassName="px-0"
      footer={
        <>
          <PageDots count={ONBOARDING_PAGE_COUNT} activeIndex={pageIndex} />
          <View className="h-4" />
          <AuthPrimaryButton label={isLastPage ? '시작하기' : '다음'} onPress={onPressNext} />
          <View className="h-2" />
          <AuthLoginLink onPressLogin={goToLogin} />
        </>
      }
    >
      <FlatList
        ref={listRef}
        data={PAGES}
        keyExtractor={(item) => String(item)}
        horizontal
        pagingEnabled
        bounces={false}
        overScrollMode="never"
        showsHorizontalScrollIndicator={false}
        onLayout={onListLayout}
        onMomentumScrollEnd={onMomentumScrollEnd}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        renderItem={({ item }) => (
          // 페이지 크기는 기기 폭·측정 높이라 className 으로 줄 수 없음
          <View className="px-4" style={{ width, height: pageHeight }}>
            {renderPage(item)}
          </View>
        )}
      />
    </AuthScreenContainer>
  );
}
