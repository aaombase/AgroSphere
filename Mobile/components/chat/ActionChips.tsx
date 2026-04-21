/**
 * ActionChips — Quick action buttons beneath bot answers.
 * Save advice, Ask follow-up, Regenerate, Summarize.
 */
import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useChipReveal } from '@/hooks/useChatAnimations';
import { FarmerColors } from '@/constants/theme';

interface ActionChipsProps {
    onSaveAdvice: () => void;
    onAskFollowUp: () => void;
    onRegenerate: () => void;
    onSummarize: () => void;
}

interface ChipProps {
    emoji: string;
    label: string;
    onPress: () => void;
    delay: number;
}

function AnimatedChip({ emoji, label, onPress, delay }: ChipProps) {
    const { animStyle, reveal } = useChipReveal(delay);

    useEffect(() => {
        reveal();
    }, []);

    return (
        <Animated.View style={animStyle}>
            <TouchableOpacity
                style={styles.chip}
                onPress={onPress}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={label}
            >
                <Text style={styles.chipEmoji}>{emoji}</Text>
                <Text style={styles.chipLabel}>{label}</Text>
            </TouchableOpacity>
        </Animated.View>
    );
}

export default function ActionChips({ onSaveAdvice, onAskFollowUp, onRegenerate, onSummarize }: ActionChipsProps) {
    const { t } = useTranslation();

    return (
        <View style={styles.container}>
            <AnimatedChip emoji="💾" label={t('chat.saveAdvice')} onPress={onSaveAdvice} delay={0} />
            <AnimatedChip emoji="💬" label={t('chat.askFollowUp')} onPress={onAskFollowUp} delay={60} />
            <AnimatedChip emoji="🔄" label={t('chat.regenerate')} onPress={onRegenerate} delay={120} />
            <AnimatedChip emoji="📝" label={t('chat.summarize')} onPress={onSummarize} delay={180} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 16,
        paddingVertical: 4,
        gap: 6,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: FarmerColors.white,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: FarmerColors.divider,
        gap: 4,
        minHeight: 40,
    },
    chipEmoji: {
        fontSize: 14,
    },
    chipLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: FarmerColors.primaryGreen,
    },
});
