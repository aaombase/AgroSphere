/**
 * SkeletonLoader — Shimmer loading placeholders using Reanimated.
 * GPU-accelerated using only opacity transforms.
 */
import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    Easing,
} from 'react-native-reanimated';

interface SkeletonProps {
    width: number | string;
    height: number;
    borderRadius?: number;
    style?: ViewStyle;
}

function SkeletonBox({ width, height, borderRadius = 8, style }: SkeletonProps) {
    const opacity = useSharedValue(0.3);

    useEffect(() => {
        opacity.value = withRepeat(
            withTiming(0.7, { duration: 800, easing: Easing.inOut(Easing.ease) }),
            -1,
            true
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));

    return (
        <Animated.View
            style={[
                {
                    width: width as any,
                    height,
                    borderRadius,
                    backgroundColor: '#E0D6CC',
                },
                style,
                animatedStyle,
            ]}
        />
    );
}

// ── Preset Variants ──────────────────────────────────────────────

export function ChatSkeleton() {
    return (
        <View style={skStyles.chatContainer}>
            {[1, 2, 3].map((i) => (
                <View key={i} style={[skStyles.chatRow, i % 2 === 0 && skStyles.chatRowRight]}>
                    {i % 2 !== 0 && <SkeletonBox width={36} height={36} borderRadius={18} />}
                    <View style={skStyles.chatBubble}>
                        <SkeletonBox width={i === 1 ? 200 : i === 2 ? 160 : 220} height={16} />
                        <SkeletonBox width={i === 1 ? 140 : i === 2 ? 120 : 180} height={16} style={{ marginTop: 8 }} />
                    </View>
                </View>
            ))}
        </View>
    );
}

export function ExpenseSkeleton() {
    return (
        <View style={skStyles.listContainer}>
            {[1, 2, 3, 4].map((i) => (
                <View key={i} style={skStyles.listItem}>
                    <SkeletonBox width={44} height={44} borderRadius={12} />
                    <View style={skStyles.listContent}>
                        <SkeletonBox width={140} height={14} />
                        <SkeletonBox width={90} height={12} style={{ marginTop: 6 }} />
                    </View>
                    <SkeletonBox width={60} height={20} borderRadius={6} />
                </View>
            ))}
        </View>
    );
}

export function MapSkeleton() {
    return (
        <View style={skStyles.mapContainer}>
            <SkeletonBox width="100%" height={250} borderRadius={16} />
            <View style={skStyles.mapInfo}>
                <SkeletonBox width={180} height={16} />
                <SkeletonBox width={120} height={14} style={{ marginTop: 8 }} />
            </View>
            <View style={skStyles.mapPins}>
                {[1, 2].map((i) => (
                    <View key={i} style={skStyles.listItem}>
                        <SkeletonBox width={40} height={40} borderRadius={20} />
                        <View style={skStyles.listContent}>
                            <SkeletonBox width={100} height={14} />
                            <SkeletonBox width={160} height={12} style={{ marginTop: 6 }} />
                        </View>
                    </View>
                ))}
            </View>
        </View>
    );
}

export default SkeletonBox;

const skStyles = StyleSheet.create({
    chatContainer: {
        padding: 16,
        gap: 16,
    },
    chatRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 10,
    },
    chatRowRight: {
        flexDirection: 'row-reverse',
    },
    chatBubble: {
        backgroundColor: '#F5F0EB',
        borderRadius: 16,
        padding: 14,
    },
    listContainer: {
        padding: 16,
        gap: 12,
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 8,
    },
    listContent: {
        flex: 1,
    },
    mapContainer: {
        padding: 16,
        gap: 16,
    },
    mapInfo: {
        paddingHorizontal: 4,
    },
    mapPins: {
        gap: 8,
    },
});
