/**
 * OnboardingOverlay — First-open micro-onboarding for chat features.
 * Shows 3 steps: templates, quick actions, save advice.
 * Uses AsyncStorage flag to show only once.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { FarmerColors } from '@/constants/theme';

const ONBOARDING_KEY = 'chat_onboarding_done';
const { width: SCREEN_W } = Dimensions.get('window');

interface OnboardingOverlayProps {
    onDismiss: () => void;
}

const STEPS = [
    { emoji: '💬', titleKey: 'chat.onboard1Title', descKey: 'chat.onboard1Desc' },
    { emoji: '⚡', titleKey: 'chat.onboard2Title', descKey: 'chat.onboard2Desc' },
    { emoji: '💾', titleKey: 'chat.onboard3Title', descKey: 'chat.onboard3Desc' },
];

export default function OnboardingOverlay({ onDismiss }: OnboardingOverlayProps) {
    const { t } = useTranslation();
    const [step, setStep] = useState(0);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        checkShouldShow();
    }, []);

    const checkShouldShow = async () => {
        try {
            const done = await AsyncStorage.getItem(ONBOARDING_KEY);
            if (done !== 'true') {
                setVisible(true);
            }
        } catch {
            setVisible(true);
        }
    };

    const handleNext = async () => {
        if (step < STEPS.length - 1) {
            setStep(step + 1);
        } else {
            await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
            setVisible(false);
            onDismiss();
        }
    };

    const handleSkip = async () => {
        await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
        setVisible(false);
        onDismiss();
    };

    if (!visible) return null;

    const current = STEPS[step];
    const isLast = step === STEPS.length - 1;

    return (
        <View style={styles.overlay}>
            <View style={styles.card}>
                <Text style={styles.emoji}>{current.emoji}</Text>
                <Text style={styles.title}>{t(current.titleKey)}</Text>
                <Text style={styles.desc}>{t(current.descKey)}</Text>

                {/* Dots */}
                <View style={styles.dotsRow}>
                    {STEPS.map((_, i) => (
                        <View
                            key={i}
                            style={[styles.dot, i === step && styles.dotActive]}
                        />
                    ))}
                </View>

                <View style={styles.actions}>
                    {!isLast && (
                        <TouchableOpacity
                            onPress={handleSkip}
                            style={styles.skipButton}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.skipText}>{t('common.skip')}</Text>
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        onPress={handleNext}
                        style={styles.nextButton}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.nextText}>
                            {isLast ? t('chat.gotIt') : t('common.next')}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
    },
    card: {
        backgroundColor: FarmerColors.white,
        borderRadius: 24,
        padding: 28,
        alignItems: 'center',
        width: SCREEN_W * 0.85,
        maxWidth: 360,
    },
    emoji: {
        fontSize: 48,
        marginBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: FarmerColors.textDark,
        textAlign: 'center',
        marginBottom: 8,
    },
    desc: {
        fontSize: 14,
        color: FarmerColors.textMuted,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 20,
    },
    dotsRow: {
        flexDirection: 'row',
        gap: 6,
        marginBottom: 20,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: FarmerColors.divider,
    },
    dotActive: {
        backgroundColor: FarmerColors.primaryGreen,
        width: 20,
    },
    actions: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
    },
    skipButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 14,
        backgroundColor: FarmerColors.inputBackground,
        alignItems: 'center',
        minHeight: 48,
        justifyContent: 'center',
    },
    skipText: {
        fontSize: 15,
        fontWeight: '600',
        color: FarmerColors.textMuted,
    },
    nextButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 14,
        backgroundColor: FarmerColors.primaryGreen,
        alignItems: 'center',
        minHeight: 48,
        justifyContent: 'center',
    },
    nextText: {
        fontSize: 15,
        fontWeight: '600',
        color: FarmerColors.white,
    },
});
