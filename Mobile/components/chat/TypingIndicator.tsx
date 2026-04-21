/**
 * TypingIndicator — Animated three-dot indicator for bot "thinking" state.
 * Uses transform + opacity only (GPU-safe).
 */
import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withSequence,
    withTiming,
    withDelay,
    Easing,
} from 'react-native-reanimated';
import { FarmerColors } from '@/constants/theme';

function Dot({ delay }: { delay: number }) {
    const translateY = useSharedValue(0);
    const opacity = useSharedValue(0.4);

    useEffect(() => {
        translateY.value = withDelay(
            delay,
            withRepeat(
                withSequence(
                    withTiming(-6, { duration: 300, easing: Easing.out(Easing.quad) }),
                    withTiming(0, { duration: 300, easing: Easing.in(Easing.quad) }),
                ),
                -1,
                false,
            ),
        );
        opacity.value = withDelay(
            delay,
            withRepeat(
                withSequence(
                    withTiming(1, { duration: 300 }),
                    withTiming(0.4, { duration: 300 }),
                ),
                -1,
                false,
            ),
        );
    }, []);

    const animStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));

    return <Animated.View style={[styles.dot, animStyle]} />;
}

export default function TypingIndicator() {
    return (
        <View style={styles.container}>
            <View style={styles.bubble}>
                <Dot delay={0} />
                <Dot delay={150} />
                <Dot delay={300} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'flex-start',
        paddingHorizontal: 16,
        paddingVertical: 4,
    },
    bubble: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: FarmerColors.white,
        paddingHorizontal: 18,
        paddingVertical: 14,
        borderRadius: 20,
        borderTopLeftRadius: 6,
        gap: 6,
        borderWidth: 1,
        borderColor: FarmerColors.divider,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: FarmerColors.primaryGreen,
    },
});
