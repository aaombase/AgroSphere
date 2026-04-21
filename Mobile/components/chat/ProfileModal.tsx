/**
 * ProfileModal — Badges, points, streak info, leaderboard placeholder.
 */
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Modal,
    ScrollView,
    StyleSheet,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { getGamificationState, GamificationState, Badge } from '@/services/gamificationService';
import { FarmerColors } from '@/constants/theme';

interface ProfileModalProps {
    visible: boolean;
    onClose: () => void;
}

function BadgeItem({ badge }: { badge: Badge }) {
    return (
        <View style={[styles.badgeItem, !badge.earned && styles.badgeLocked]}>
            <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
            <View style={styles.badgeInfo}>
                <Text style={[styles.badgeTitle, !badge.earned && styles.badgeTitleLocked]}>
                    {badge.title}
                </Text>
                <Text style={styles.badgeDesc}>{badge.description}</Text>
            </View>
            {badge.earned && <Text style={styles.checkmark}>✅</Text>}
        </View>
    );
}

export default function ProfileModal({ visible, onClose }: ProfileModalProps) {
    const { t } = useTranslation();
    const [state, setState] = useState<GamificationState | null>(null);

    useEffect(() => {
        if (visible) {
            getGamificationState().then(setState).catch(console.error);
        }
    }, [visible]);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modal}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>{t('chat.profileTitle')}</Text>
                        <TouchableOpacity
                            onPress={onClose}
                            style={styles.closeButton}
                            accessibilityRole="button"
                            accessibilityLabel={t('chat.close')}
                        >
                            <Text style={styles.closeText}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
                        {/* Stats */}
                        <View style={styles.statsRow}>
                            <View style={styles.statCard}>
                                <Text style={styles.statValue}>⭐ {state?.points ?? 0}</Text>
                                <Text style={styles.statLabel}>{t('chat.totalPoints')}</Text>
                            </View>
                            <View style={styles.statCard}>
                                <Text style={styles.statValue}>🔥 {state?.streak ?? 0}</Text>
                                <Text style={styles.statLabel}>{t('chat.dayStreak')}</Text>
                            </View>
                            <View style={styles.statCard}>
                                <Text style={styles.statValue}>🏅 Lv.{state?.level ?? 1}</Text>
                                <Text style={styles.statLabel}>{t('chat.level')}</Text>
                            </View>
                        </View>

                        {/* Badges */}
                        <Text style={styles.sectionTitle}>{t('chat.badges')}</Text>
                        {state?.badges.map((badge) => (
                            <BadgeItem key={badge.id} badge={badge} />
                        ))}

                        {/* Privacy */}
                        <View style={styles.privacySection}>
                            <Text style={styles.privacyTitle}>🔒 {t('chat.privacyTitle')}</Text>
                            <Text style={styles.privacyText}>{t('chat.privacyDesc')}</Text>
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modal: {
        backgroundColor: FarmerColors.backgroundCream,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '80%',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 12,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: FarmerColors.textDark,
    },
    closeButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: FarmerColors.inputBackground,
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeText: {
        fontSize: 16,
        color: FarmerColors.textMuted,
        fontWeight: '600',
    },
    scroll: {
        paddingHorizontal: 20,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 24,
    },
    statCard: {
        flex: 1,
        backgroundColor: FarmerColors.white,
        borderRadius: 14,
        padding: 14,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: FarmerColors.divider,
    },
    statValue: {
        fontSize: 18,
        fontWeight: '700',
        color: FarmerColors.textDark,
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 11,
        color: FarmerColors.textLight,
        fontWeight: '500',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: FarmerColors.textDark,
        marginBottom: 12,
    },
    badgeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: FarmerColors.white,
        borderRadius: 14,
        padding: 14,
        marginBottom: 8,
        gap: 12,
        borderWidth: 1,
        borderColor: FarmerColors.divider,
    },
    badgeLocked: {
        opacity: 0.5,
    },
    badgeEmoji: {
        fontSize: 28,
    },
    badgeInfo: {
        flex: 1,
    },
    badgeTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: FarmerColors.textDark,
    },
    badgeTitleLocked: {
        color: FarmerColors.textLight,
    },
    badgeDesc: {
        fontSize: 12,
        color: FarmerColors.textMuted,
        marginTop: 2,
    },
    checkmark: {
        fontSize: 18,
    },
    privacySection: {
        backgroundColor: FarmerColors.inputBackground,
        borderRadius: 14,
        padding: 16,
        marginTop: 16,
        marginBottom: 32,
    },
    privacyTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: FarmerColors.textDark,
        marginBottom: 6,
    },
    privacyText: {
        fontSize: 13,
        color: FarmerColors.textMuted,
        lineHeight: 18,
    },
});
