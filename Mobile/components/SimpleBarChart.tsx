/**
 * SimpleBarChart — Lightweight expense chart using pure View + Reanimated.
 * No external chart library needed. GPU-accelerated height animations.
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

interface BarData {
    label: string;
    value: number;
    color: string;
    emoji?: string;
}

interface Props {
    data: BarData[];
    height?: number;
}

function Bar({ item, maxValue, barHeight }: { item: BarData; maxValue: number; barHeight: number }) {
    const targetHeight = maxValue > 0 ? (item.value / maxValue) * barHeight : 0;
    const animHeight = useSharedValue(0);

    useEffect(() => {
        animHeight.value = withTiming(targetHeight, {
            duration: 600,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        });
    }, [targetHeight]);

    const barStyle = useAnimatedStyle(() => ({
        height: animHeight.value,
    }));

    return (
        <View style={styles.barColumn}>
            <Text style={styles.barValue}>
                {item.value > 0 ? `₹${item.value >= 1000 ? `${(item.value / 1000).toFixed(1)}k` : item.value}` : ''}
            </Text>
            <View style={[styles.barTrack, { height: barHeight }]}>
                <Animated.View
                    style={[
                        styles.barFill,
                        { backgroundColor: item.color },
                        barStyle,
                    ]}
                />
            </View>
            <Text style={styles.barLabel}>{item.emoji || ''}</Text>
            <Text style={styles.barLabelText}>{item.label}</Text>
        </View>
    );
}

export default function SimpleBarChart({ data, height = 150 }: Props) {
    const maxValue = Math.max(...data.map((d) => d.value), 1);

    return (
        <View style={styles.container}>
            <View style={styles.chartArea}>
                {data.map((item, idx) => (
                    <Bar key={idx} item={item} maxValue={maxValue} barHeight={height} />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: 12,
    },
    chartArea: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'flex-end',
        paddingHorizontal: 8,
    },
    barColumn: {
        alignItems: 'center',
        flex: 1,
    },
    barValue: {
        fontSize: 10,
        fontWeight: '600',
        color: FarmerColors.textMuted,
        marginBottom: 4,
    },
    barTrack: {
        width: 28,
        borderRadius: 6,
        backgroundColor: FarmerColors.inputBackground,
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    barFill: {
        width: '100%',
        borderRadius: 6,
        minHeight: 2,
    },
    barLabel: {
        fontSize: 16,
        marginTop: 6,
    },
    barLabelText: {
        fontSize: 9,
        color: FarmerColors.textLight,
        marginTop: 2,
        textAlign: 'center',
    },
});
