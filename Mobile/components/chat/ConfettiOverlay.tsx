/**
 * ConfettiOverlay — Lightweight confetti burst for reward actions.
 * Uses the useConfetti hook from useChatAnimations.
 * Max 16 particles, GPU-safe transforms only.
 */
import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { ConfettiParticle } from '@/hooks/useChatAnimations';

interface ConfettiOverlayProps {
    particles: ConfettiParticle[];
}

function Particle({ particle }: { particle: ConfettiParticle }) {
    const animStyle = useAnimatedStyle(() => ({
        opacity: particle.opacity.value,
        transform: [
            { translateX: particle.x.value },
            { translateY: particle.y.value },
            { scale: particle.scale.value },
            { rotate: `${particle.rotation.value}deg` },
        ],
    }));

    return (
        <Animated.View
            style={[
                styles.particle,
                { backgroundColor: particle.color },
                animStyle,
            ]}
        />
    );
}

export default function ConfettiOverlay({ particles }: ConfettiOverlayProps) {
    return (
        <>
            {particles.map((p, i) => (
                <Particle key={i} particle={p} />
            ))}
        </>
    );
}

const styles = StyleSheet.create({
    particle: {
        position: 'absolute',
        width: 8,
        height: 8,
        borderRadius: 2,
    },
});
