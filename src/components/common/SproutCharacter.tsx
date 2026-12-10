import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
    cancelAnimation,
    Easing,
    Extrapolation,
    interpolate,
    SharedValue,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";

// 움직임 한 바퀴(ms): 왼쪽 보기 → 오른쪽 보기 → 정면 → 하하하 웃기 → 잠깐 쉬기
const CYCLE = 10000

// 고개 방향: -1 왼쪽, 0 정면, 1 오른쪽
function lookAt(time: number) {
    "worklet"
    return interpolate(time, [0, 600, 1800, 2800, 4600, 5600, 6600, CYCLE], [0, 0, -1, -1, 1, 1, 0, 0])
}

// 웃는 표정 정도: 0 평소, 1 웃는 중
function laughAt(time: number) {
    "worklet"
    return interpolate(time, [6800, 6950, 8850, 9050], [0, 1, 1, 0], Extrapolation.CLAMP)
}

// "하" 한 번마다 위로 통 튀는 정도 (세 번)
function beatAt(time: number) {
    "worklet"
    return interpolate(
        time,
        [7000, 7200, 7450, 7600, 7800, 8050, 8200, 8400, 8650],
        [0, 1, 0, 0, 1, 0, 0, 1, 0],
        Extrapolation.CLAMP
    )
}

// 머리 위에 차례로 나타나는 "하" 한 글자
function Ha({ clock, index, size }: { clock: SharedValue<number>, index: number, size: number }) {
    const style = useAnimatedStyle(() => {
        const start = 7000 + index * 600
        const shown = interpolate(clock.value, [start, start + 150, 8850, 9050], [0, 1, 1, 0], Extrapolation.CLAMP)
        return { opacity: shown, transform: [{ translateY: (1 - shown) * 6 }] }
    })

    return (
        // 가운데 글자는 조금 더 위에 둔다
        <Animated.Text style={[style, { fontSize: size * 0.22, fontWeight: "bold", color: "#b4604f", marginBottom: index === 1 ? 3 : 0 }]}>
            하
        </Animated.Text>
    );
}

// 새싹 캐릭터 (react-native-svg 없이 View로 그린다. 크기에 비례해 그려진다)
// animated: 천천히 두리번거리다가 정면을 보고 "하하하" 웃는다
export default function SproutCharacter({ size = 48, animated = false }: { size?: number, animated?: boolean }) {
    const head = size * 0.62
    const dot = Math.max(2, size * 0.05)

    const clock = useSharedValue(0)

    useEffect(() => {
        if (!animated) return
        clock.value = withRepeat(withTiming(CYCLE, { duration: CYCLE, easing: Easing.linear }), -1, false)
        return () => {
            cancelAnimation(clock)
            clock.value = 0
        }
    }, [animated, clock])

    // 머리 전체: 보는 쪽으로 살짝 기울고, 웃을 때 위아래로 튄다
    const headStyle = useAnimatedStyle(() => {
        const look = lookAt(clock.value)
        return {
            transform: [
                { translateX: look * size * 0.05 },
                { translateY: -beatAt(clock.value) * size * 0.06 },
                { rotate: `${look * 7}deg` },
            ],
        }
    })
    // 눈·볼·입: 머리보다 더 많이 움직여서 고개를 돌리는 것처럼 보인다
    const faceStyle = useAnimatedStyle(() => ({ transform: [{ translateX: lookAt(clock.value) * head * 0.14 }] }))
    const normalStyle = useAnimatedStyle(() => ({ opacity: 1 - laughAt(clock.value) }))
    const laughStyle = useAnimatedStyle(() => ({ opacity: laughAt(clock.value) }))
    const openMouthStyle = useAnimatedStyle(() => ({
        opacity: laughAt(clock.value),
        transform: [{ scaleY: 0.7 + beatAt(clock.value) * 0.4 }],
    }))

    // 눈 하나: 평소에는 동그란 눈, 웃을 때는 ^ 모양
    const eye = (
        <View style={{ width: dot, height: dot }}>
            <Animated.View style={[normalStyle, { width: dot, height: dot, borderRadius: dot, backgroundColor: "#4a3426" }]} />
            <Animated.View
                style={[laughStyle, {
                    position: "absolute",
                    left: -dot * 0.4,
                    width: dot * 1.8,
                    height: dot,
                    borderTopLeftRadius: dot,
                    borderTopRightRadius: dot,
                    borderWidth: Math.max(1, size * 0.025),
                    borderBottomWidth: 0,
                    borderColor: "#4a3426"
                }]}
            />
        </View>
    )

    return (
        <View style={{ width: size, height: size }}>
            <View
                accessibilityLabel="새싹 캐릭터"
                style={{ width: size, height: size, borderRadius: size / 2 }}
                className="overflow-hidden bg-[#f6eee3]"
            >
                <Animated.View style={[headStyle, { width: size, height: size, alignItems: "center", justifyContent: "center" }]}>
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
                        <Animated.View style={[faceStyle, { flexDirection: "row", gap: head * 0.3, marginTop: head * 0.14 }]}>
                            {eye}
                            {eye}
                        </Animated.View>
                        {/* 볼 */}
                        <Animated.View style={[faceStyle, { position: "absolute", top: head * 0.58, left: 0, width: head }]}>
                            <View style={{ position: "absolute", left: head * 0.14, width: dot * 1.6, height: dot, borderRadius: dot, backgroundColor: "#f2a8a0" }} />
                            <View style={{ position: "absolute", right: head * 0.14, width: dot * 1.6, height: dot, borderRadius: dot, backgroundColor: "#f2a8a0" }} />
                        </Animated.View>
                        {/* 입: 평소에는 미소, 웃을 때는 크게 벌린 입 */}
                        <Animated.View style={[faceStyle, { marginTop: head * 0.06, width: head * 0.3, alignItems: "center" }]}>
                            <Animated.View
                                style={[normalStyle, {
                                    width: head * 0.2,
                                    height: head * 0.1,
                                    borderBottomLeftRadius: head,
                                    borderBottomRightRadius: head,
                                    borderWidth: Math.max(1, size * 0.02),
                                    borderTopWidth: 0,
                                    borderColor: "#b4604f"
                                }]}
                            />
                            <Animated.View
                                style={[openMouthStyle, {
                                    position: "absolute",
                                    top: 0,
                                    width: head * 0.28,
                                    height: head * 0.16,
                                    borderBottomLeftRadius: head,
                                    borderBottomRightRadius: head,
                                    backgroundColor: "#b4604f"
                                }]}
                            />
                        </Animated.View>
                    </View>
                </Animated.View>
            </View>

            {/* 하하하: 원 위쪽 바깥에 겹쳐 보여준다 */}
            {animated && (
                <View
                    pointerEvents="none"
                    style={{ position: "absolute", top: -size * 0.24, left: 0, right: 0, flexDirection: "row", justifyContent: "center", alignItems: "flex-end" }}
                >
                    {[0, 1, 2].map((index) => <Ha key={index} clock={clock} index={index} size={size} />)}
                </View>
            )}
        </View>
    );
}
