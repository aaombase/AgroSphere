/**
 * RatingFeedback — 3 emoji quick ratings + "More" text feedback.
 * Awards +5 points and triggers confetti on helpful rating.
 */
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FarmerColors } from '@/constants/theme';

interface RatingFeedbackProps {
    onRate: (rating: 'helpful' | 'neutral' | 'unhelpful', feedback?: string) => void;
    disabled?: boolean;
}

export default function RatingFeedback({ onRate, disabled }: RatingFeedbackProps) {
    const { t } = useTranslation();
    const [selected, setSelected] = useState<string | null>(null);
    const [showMore, setShowMore] = useState(false);
    const [feedback, setFeedback] = useState('');

    const handleRate = (rating: 'helpful' | 'neutral' | 'unhelpful') => {
        if (disabled || selected) return;
        setSelected(rating);
        onRate(rating);
    };

    const handleSubmitFeedback = () => {
        if (feedback.trim()) {
            onRate('neutral', feedback.trim());
            setShowMore(false);
        }
    };

    if (selected) {
        return (
            <View style={styles.container}>
                <Text style={styles.thanksText}>
                    {selected === 'helpful' ? '🎉 ' : ''}{t('chat.thanksFeedback')}
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{t('chat.rateAnswer')}</Text>
            <View style={styles.row}>
                <TouchableOpacity
                    style={styles.emojiButton}
                    onPress={() => handleRate('helpful')}
                    activeOpacity={0.6}
                    accessibilityRole="button"
                    accessibilityLabel={t('chat.helpful')}
                >
                    <Text style={styles.emoji}>🙂</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.emojiButton}
                    onPress={() => handleRate('neutral')}
                    activeOpacity={0.6}
                    accessibilityRole="button"
                    accessibilityLabel={t('chat.neutral')}
                >
                    <Text style={styles.emoji}>😐</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.emojiButton}
                    onPress={() => handleRate('unhelpful')}
                    activeOpacity={0.6}
                    accessibilityRole="button"
                    accessibilityLabel={t('chat.unhelpful')}
                >
                    <Text style={styles.emoji}>🙁</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.moreButton}
                    onPress={() => setShowMore(!showMore)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={t('chat.moreFeedback')}
                >
                    <Text style={styles.moreText}>{t('chat.more')}</Text>
                </TouchableOpacity>
            </View>
            {showMore && (
                <View style={styles.feedbackRow}>
                    <TextInput
                        style={styles.feedbackInput}
                        placeholder={t('chat.feedbackPlaceholder')}
                        placeholderTextColor={FarmerColors.textLight}
                        value={feedback}
                        onChangeText={setFeedback}
                        multiline
                        maxLength={200}
                    />
                    <TouchableOpacity
                        style={[styles.submitButton, !feedback.trim() && styles.submitDisabled]}
                        onPress={handleSubmitFeedback}
                        disabled={!feedback.trim()}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.submitText}>{t('chat.submit')}</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
        paddingVertical: 4,
    },
    label: {
        fontSize: 12,
        color: FarmerColors.textLight,
        marginBottom: 6,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    emojiButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: FarmerColors.inputBackground,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emoji: {
        fontSize: 22,
    },
    moreButton: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: FarmerColors.inputBackground,
        minHeight: 40,
        justifyContent: 'center',
    },
    moreText: {
        fontSize: 13,
        fontWeight: '500',
        color: FarmerColors.textMuted,
    },
    thanksText: {
        fontSize: 13,
        color: FarmerColors.primaryGreen,
        fontWeight: '600',
    },
    feedbackRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 8,
    },
    feedbackInput: {
        flex: 1,
        backgroundColor: FarmerColors.inputBackground,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 13,
        color: FarmerColors.textDark,
        maxHeight: 60,
    },
    submitButton: {
        backgroundColor: FarmerColors.primaryGreen,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        justifyContent: 'center',
        minHeight: 40,
    },
    submitDisabled: {
        opacity: 0.5,
    },
    submitText: {
        fontSize: 13,
        fontWeight: '600',
        color: FarmerColors.white,
    },
});
