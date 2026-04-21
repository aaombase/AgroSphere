/**
 * useChatAnimations — reusable reanimated hooks for the chat UI.
 * All animations use transform + opacity only (GPU-accelerated).
 */
import { useCallback } from 'react';
import {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSequence,
    withSpring,
    withDelay,
    Easing,
    type SharedValue,
} from 'react-native-reanimated';

// ── Message entrance (slide up + fade in) ───────────────────────────────────

export function useMessageEntrance() {
    const translateY = useSharedValue(14);
    const opacity = useSharedValue(0);

    const animStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));

    const enter = useCallback(() => {
        translateY.value = 14;
        opacity.value = 0;
        translateY.value = withTiming(0, {
            duration: 260,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        });
        opacity.value = withTiming(1, {
            duration: 240,
            easing: Easing.out(Easing.quad),
        });
    }, []);

    return { animStyle, enter };
}

// ── Send button bounce ──────────────────────────────────────────────────────

export function useSendBounce() {
    const scale = useSharedValue(1);

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const bounce = useCallback(() => {
        scale.value = withSequence(
            withTiming(0.88, { duration: 80, easing: Easing.out(Easing.quad) }),
            withSpring(1.06, { damping: 8, stiffness: 300, mass: 0.4 }),
            withTiming(1, { duration: 100, easing: Easing.out(Easing.quad) }),
        );
    }, []);

    return { animStyle, bounce };
}

// ── Level progress bar (scaleX) ─────────────────────────────────────────────

export function useLevelProgress(initialProgress: number = 0) {
    const scaleX = useSharedValue(initialProgress);

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ scaleX: scaleX.value }],
    }));

    const animateTo = useCallback((target: number) => {
        scaleX.value = withTiming(Math.min(Math.max(target, 0), 1), {
            duration: 400,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        });
    }, []);

    return { animStyle, animateTo, scaleX };
}

// ── Action chips reveal (translateY + opacity) ──────────────────────────────

export function useChipReveal(delay: number = 0) {
    const translateY = useSharedValue(10);
    const opacity = useSharedValue(0);

    const animStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));

    const reveal = useCallback(() => {
        translateY.value = 10;
        opacity.value = 0;
        translateY.value = withDelay(
            delay,
            withTiming(0, { duration: 200, easing: Easing.out(Easing.quad) }),
        );
        opacity.value = withDelay(
            delay,
            withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) }),
        );
    }, [delay]);

    return { animStyle, reveal };
}

// ── Confetti particle ───────────────────────────────────────────────────────

export interface ConfettiParticle {
    x: SharedValue<number>;
    y: SharedValue<number>;
    opacity: SharedValue<number>;
    scale: SharedValue<number>;
    rotation: SharedValue<number>;
    color: string;
}

const CONFETTI_COLORS = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
    '#98D8C8', '#FFD93D', '#6BCB77', '#FF8E53',
    '#C084FC', '#FB923C', '#34D399', '#F472B6',
];

export function useConfetti(count: number = 16) {
    const particles: ConfettiParticle[] = Array.from({ length: count }, (_, i) => ({
        x: useSharedValue(0),
        y: useSharedValue(0),
        opacity: useSharedValue(0),
        scale: useSharedValue(0),
        rotation: useSharedValue(0),
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    }));

    const burst = useCallback(() => {
        particles.forEach((p, i) => {
            const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
            const distance = 40 + Math.random() * 80;
            const targetX = Math.cos(angle) * distance;
            const targetY = Math.sin(angle) * distance;

            // Reset
            p.x.value = 0;
            p.y.value = 0;
            p.opacity.value = 0;
            p.scale.value = 0;
            p.rotation.value = 0;

            const d = i * 15; // stagger

            // Burst out
            p.opacity.value = withDelay(d, withTiming(1, { duration: 80 }));
            p.scale.value = withDelay(d, withSequence(
                withSpring(1.2, { damping: 6, stiffness: 200 }),
                withTiming(0.6, { duration: 200 }),
            ));
            p.x.value = withDelay(d, withTiming(targetX, { duration: 350, easing: Easing.out(Easing.cubic) }));
            p.y.value = withDelay(d, withSequence(
                withTiming(targetY, { duration: 350, easing: Easing.out(Easing.cubic) }),
                // Fall down
                withTiming(targetY + 120, { duration: 500, easing: Easing.in(Easing.quad) }),
            ));
            p.rotation.value = withDelay(d,
                withTiming(360 * (Math.random() > 0.5 ? 1 : -1), { duration: 800 }),
            );
            // Fade out at end
            p.opacity.value = withDelay(d + 500,
                withTiming(0, { duration: 350 }),
            );
        });
    }, []);

    return { particles, burst };
}
