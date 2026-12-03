import { Text, View } from "react-native";
import BottomNav, { NavKey } from "@/components/common/BottomNav";
import SproutCharacter from "@/components/common/SproutCharacter";

// 아직 만들지 않은 탭 화면
export default function ComingSoon({ active, title }: { active: NavKey, title: string }) {
    return (
        <View className="flex-1 bg-[#f6f7fb]">
            <Text accessibilityRole="header" className="p-5 text-2xl font-bold">{title}</Text>
            <View className="flex-1 items-center justify-center gap-3">
                <SproutCharacter size={80} />
                <Text className="text-sm text-slate-500">아직 준비 중인 화면이에요.</Text>
            </View>
            <BottomNav active={active} />
        </View>
    );
}
