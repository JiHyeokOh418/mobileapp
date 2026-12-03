import { Text, View } from "react-native";
import { ApiError } from "@/lib/api";

// API 에러 안내: 401은 로그인, 필수 동의 403은 동의 안내
// (로그인·동의 화면은 아직 앱에 없어 안내 문구만 보여준다)
export default function ApiErrorMessage({ error }: { error: Error }) {
    if (error instanceof ApiError && error.status === 401) {
        return (
            <View className="gap-1">
                <Text className="text-base">로그인이 필요합니다.</Text>
            </View>
        );
    }

    if (error instanceof ApiError && error.message.startsWith("CONSENT_REQUIRED")) {
        return <Text className="text-base">서비스를 이용하려면 필수 동의가 필요합니다.</Text>;
    }

    return (
        <Text accessibilityRole="alert" className="text-red-600">
            {error instanceof ApiError ? error.message : "서버에 연결할 수 없습니다."}
        </Text>
    );
}
