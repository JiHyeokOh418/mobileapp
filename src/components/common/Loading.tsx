import { ActivityIndicator, View } from "react-native";

export default function Loading() {
    return (
        <View className="items-center py-6">
            <ActivityIndicator color="#2f66e8" />
        </View>
    );
}
