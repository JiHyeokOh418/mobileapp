import { Stack } from 'expo-router'

export default function SubStackLayout() {
    return (
        <Stack
            screenOptions={{
                // headerShown: false,
                headerStyle: {backgroundColor: "#2F6FED"},
                headerTintColor: "#fff",
                headerTitleStyle: {
                    fontWeight: "bold"
                }
            }}
            // 스텍의 구성
        >
            {/* 지도 위에 떠 있는 자체 헤더를 쓴다 */}
            <Stack.Screen name="hospitals/index" options={{headerShown: false}} />
            <Stack.Screen name="directions/index" options={{title: "길찾기"}} />
            <Stack.Screen name="request/index" options={{title: "진료 요청", headerShown: false}} />
            <Stack.Screen name="waiting/index" options={{title: "병원 연락 대기", headerShown: false}} />
            <Stack.Screen name="chat/[id]/index" options={{title: "예약 채팅", headerShown: false}} />
            <Stack.Screen name="confirm/[id]/index" options={{title: "진료 예약 확정", headerShown: false}} />
            {/* 진료 후 선택(S10)은 뒤 화면 위에 뜨는 바텀시트 */}
            <Stack.Screen name="after/[id]/index" options={{title: "진료 후 선택", headerShown: false, presentation: "transparentModal", animation: "fade"}} />
        </Stack>
    )
}
