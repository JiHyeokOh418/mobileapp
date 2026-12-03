<<<<<<< HEAD
import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import BottomNav from "@/components/common/BottomNav";
=======
import { Redirect } from 'expo-router';
>>>>>>> 4e3140b63ad65bbf8d753877dcbfd1f97fb8d899

import useAuthStore from '@/stores/useAuthStore';

<<<<<<< HEAD
    return (
        <View className="flex-1">
            <ScrollView className="flex-1" contentContainerClassName="gap-4 p-5">
                <Text>Hello, World!😎</Text>
                {/* 임시 진입점: 홈 화면이 만들어지면 그쪽 메뉴로 옮긴다 */}
                <Pressable
                    accessibilityRole="button"
                    className="h-12 items-center justify-center rounded-2xl bg-[#2f66e8]"
                    onPress={() => router.push("/diaries")}
                >
                    <Text className="font-bold text-white">마음 일기</Text>
                </Pressable>
            </ScrollView>
            <BottomNav active="home" />
        </View>
    )
=======
// 앱 진입 분기: 로그인 안 됨 → 로그인, 필수 동의 전 → 약관 동의, 그 외 → 홈
// 토큰·동의 확인은 스플래시 작업(_layout.tsx 의 BOOT_TASKS)이 하고, 끝날 때까지는 스플래시가 화면을 덮고 있다
export default function Index() {
  const isAuthChecked = useAuthStore((state) => state.isAuthChecked);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const needsConsent = useAuthStore((state) => state.needsConsent);

  if (!isAuthChecked) return null;
  if (!isLoggedIn) return <Redirect href="/login" />;

  return <Redirect href={needsConsent ? '/signup/terms' : '/home'} />;
>>>>>>> 4e3140b63ad65bbf8d753877dcbfd1f97fb8d899
}
