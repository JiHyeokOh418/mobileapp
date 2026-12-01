import { Stack } from 'expo-router'

// 모든 화면이 디자인의 자체 상단 바를 쓰므로 기본 헤더는 끈다.
// 캘린더·일기 목록은 탭바 유지를 위해 (tabs)/record 로 이동했다.
export default function SubStackLayout() {
    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="diary/[date]/index" options={{title: "마음 일기 쓰기"}} />
            <Stack.Screen name="emotion/index" options={{title: "감정 기록"}} />
            <Stack.Screen name="emotion/[date]/index" options={{title: "기분 기록 상세"}} />
            <Stack.Screen name="sleep/index" options={{title: "수면 기록"}} />
            <Stack.Screen name="exercise/index" options={{title: "운동 기록"}} />
            <Stack.Screen name="goal/index" options={{title: "일일목표"}} />
        </Stack>
    )
}
