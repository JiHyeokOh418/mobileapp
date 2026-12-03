import { View } from "react-native";

// 새싹 캐릭터 (react-native-svg 없이 View로 그린다. 크기에 비례해 그려진다)
export default function SproutCharacter({ size = 48 }: { size?: number }) {
    const head = size * 0.62
    const dot = Math.max(2, size * 0.05)

    return (
        <View
            accessibilityLabel="새싹 캐릭터"
            style={{ width: size, height: size, borderRadius: size / 2 }}
            className="items-center justify-center overflow-hidden bg-[#f6eee3]"
        >
            {/* 떡잎 */}
            <View style={{ position: "absolute", top: size * 0.1, flexDirection: "row", gap: size * 0.02 }}>
                <View style={{ width: size * 0.16, height: size * 0.09, borderRadius: size, backgroundColor: "#6bb36b", transform: [{ rotate: "-25deg" }] }} />
                <View style={{ width: size * 0.16, height: size * 0.09, borderRadius: size, backgroundColor: "#4f9d55", transform: [{ rotate: "25deg" }] }} />
            </View>

            {/* 얼굴 */}
            <View
                style={{ width: head, height: head, borderRadius: head / 2, marginTop: size * 0.12, backgroundColor: "#f6d3b3" }}
                className="items-center overflow-hidden"
            >
                {/* 머리카락 */}
                <View style={{ width: head, height: head * 0.34, backgroundColor: "#8a5a3c" }} />
                {/* 눈 */}
                <View style={{ flexDirection: "row", gap: head * 0.3, marginTop: head * 0.14 }}>
                    <View style={{ width: dot, height: dot, borderRadius: dot, backgroundColor: "#4a3426" }} />
                    <View style={{ width: dot, height: dot, borderRadius: dot, backgroundColor: "#4a3426" }} />
                </View>
                {/* 볼 */}
                <View style={{ position: "absolute", top: head * 0.58, left: head * 0.14, width: dot * 1.6, height: dot, borderRadius: dot, backgroundColor: "#f2a8a0" }} />
                <View style={{ position: "absolute", top: head * 0.58, right: head * 0.14, width: dot * 1.6, height: dot, borderRadius: dot, backgroundColor: "#f2a8a0" }} />
                {/* 입 */}
                <View
                    style={{
                        marginTop: head * 0.06,
                        width: head * 0.2,
                        height: head * 0.1,
                        borderBottomLeftRadius: head,
                        borderBottomRightRadius: head,
                        borderWidth: Math.max(1, size * 0.02),
                        borderTopWidth: 0,
                        borderColor: "#b4604f"
                    }}
                />
            </View>
        </View>
    );
}
