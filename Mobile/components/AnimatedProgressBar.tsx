/**
 * AnimatedProgressBar — XP progress bar with smooth fill animation.
 * Uses only transform (scaleX) for GPU acceleration.
 */
import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    Easing,
} from 'react-native-reanimated';
import { FarmerColors } from '@/constants/theme';

interface Props {
    progress: number; // 0–1
    level: number;
    points: number;
    label?: string;
}

export default function AnimatedProgressBar({ progress, level, points, label }: Props) {
    const fillWidth = useSharedValue(0);

    useEffect(() => {
        fillWidth.value = withTiming(progress, {
            duration: 800,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        });
    }, [progress]);

    const fillStyle = useAnimatedStyle(() => ({
        transform: [{ scaleX: fillWidth.value }],
    }));

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.levelBadge}>
                    <Text style={styles.levelText}>Lv {level}</Text>
                </View>
                <Text style={styles.pointsText}>{points} XP</Text>
                {label && <Text style={styles.label}>{label}</Text>}
            </View>
            <View style={styles.track}>
                <Animated.View style={[styles.fill, fillStyle]} />
            </View>
            <Text style={styles.percentText}>{Math.round(progress * 100)}%</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: 8,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 8,
    },
    levelBadge: {
        backgroundColor: FarmerColors.primaryGreen,
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 10,
    },
    levelText: {
        color: FarmerColors.white,
        fontSize: 12,
        fontWeight: '700',
    },
    pointsText: {
        fontSize: 14,
        fontWeight: '600',
        color: FarmerColors.textDark,
    },
    label: {
        fontSize: 12,
        color: FarmerColors.textMuted,
        marginLeft: 'auto',
    },
    track: {
        height: 10,
        backgroundColor: FarmerColors.inputBackground,
        borderRadius: 5,
        overflow: 'hidden',
    },
    fill: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        right: 0,
        backgroundColor: FarmerColors.primaryGreen,
        borderRadius: 5,
        transformOrigin: 'left',
    },
    percentText: {
        fontSize: 11,
        color: FarmerColors.textLight,
        marginTop: 4,
        textAlign: 'right',
    },
});
