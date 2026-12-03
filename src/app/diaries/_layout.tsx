import { Stack } from "expo-router";

// 마음 일기 화면들의 이동 틀 (헤더는 화면마다 DiaryHeader를 쓴다)
export default function DiaryLayout() {
    return <Stack screenOptions={{ headerShown: false }} />;
}
