/**
 * ErrorCard — Friendly error UI with retry and save draft actions.
 */
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FarmerColors } from '@/constants/theme';

interface ErrorCardProps {
    onRetry: () => void;
    onSaveDraft?: () => void;
}

export default function ErrorCard({ onRetry, onSaveDraft }: ErrorCardProps) {
    const { t } = useTranslation();

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <Text style={styles.emoji}>😔</Text>
                <Text style={styles.title}>{t('chat.errorTitle')}</Text>
                <Text style={styles.message}>{t('chat.errorMessage')}</Text>
                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={onRetry}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityLabel={t('chat.retry')}
                    >
                        <Text style={styles.retryText}>🔄 {t('chat.retry')}</Text>
                    </TouchableOpacity>
                    {onSaveDraft && (
                        <TouchableOpacity
                            style={styles.draftButton}
                            onPress={onSaveDraft}
                            activeOpacity={0.7}
                            accessibilityRole="button"
                            accessibilityLabel={t('chat.saveDraft')}
                        >
                            <Text style={styles.draftText}>💾 {t('chat.saveDraft')}</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
        paddingVertical: 4,
        alignItems: 'flex-start',
    },
    card: {
        backgroundColor: '#FFF5F5',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#FFCDD2',
        maxWidth: '85%',
    },
    emoji: {
        fontSize: 28,
        marginBottom: 8,
    },
    title: {
        fontSize: 15,
        fontWeight: '700',
        color: FarmerColors.error,
        marginBottom: 4,
    },
    message: {
        fontSize: 13,
        color: FarmerColors.textMuted,
        lineHeight: 18,
        marginBottom: 12,
    },
    actions: {
        flexDirection: 'row',
        gap: 8,
    },
    retryButton: {
        backgroundColor: FarmerColors.error,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        minHeight: 48,
        justifyContent: 'center',
    },
    retryText: {
        fontSize: 14,
        fontWeight: '600',
        color: FarmerColors.white,
    },
    draftButton: {
        backgroundColor: FarmerColors.white,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: FarmerColors.divider,
        minHeight: 48,
        justifyContent: 'center',
    },
    draftText: {
        fontSize: 14,
        fontWeight: '600',
        color: FarmerColors.textDark,
    },
});
