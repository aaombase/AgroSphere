/**
 * GamificationBanner — Header with app title, level, points, streak.
 * Tap badge to open ProfileModal.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useLevelProgress } from '@/hooks/useChatAnimations';
import { getGamificationState, GamificationState } from '@/services/gamificationService';
import { FarmerColors } from '@/constants/theme';

interface GamificationBannerProps {
    onBadgePress: () => void;
    refreshKey?: number; // increment to force refresh
}

export default function GamificationBanner({ onBadgePress, refreshKey }: GamificationBannerProps) {
    const { t } = useTranslation();
    const [state, setState] = useState<GamificationState | null>(null);
    const { animStyle: barStyle, animateTo } = useLevelProgress(0);

    useEffect(() => {
        loadState();
    }, [refreshKey]);

    const loadState = async () => {
        try {
            const s = await getGamificationState();
            setState(s);
            animateTo(s.levelProgress);
        } catch (e) {
            console.log('[Gamification] Load failed:', e);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.topRow}>
                <View style={styles.titleRow}>
                    <Text style={styles.logo}>🌾</Text>
                    <Text style={styles.title}>{t('chat.screenTitle')}</Text>
                </View>

                <TouchableOpacity
                    style={styles.badgeContainer}
                    onPress={onBadgePress}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={t('chat.viewProfile')}
                >
                    {state && state.streak > 0 && (
                        <View style={styles.streakBadge}>
                            <Text style={styles.streakText}>🔥 {state.streak}</Text>
                        </View>
                    )}
                    <View style={styles.pointsBadge}>
                        <Text style={styles.pointsText}>⭐ {state?.points ?? 0}</Text>
                    </View>
                    <View style={styles.levelBadge}>
                        <Text style={styles.levelText}>Lv.{state?.level ?? 1}</Text>
                    </View>
                </TouchableOpacity>
            </View>

            {/* Level progress bar */}
            <View style={styles.progressTrack}>
                <Animated.View style={[styles.progressFill, barStyle, { transformOrigin: 'left' }]} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: FarmerColors.white,
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: FarmerColors.divider,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    logo: {
        fontSize: 24,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: FarmerColors.textDark,
    },
    badgeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    streakBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF3E0',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
    },
    streakText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#E65100',
    },
    pointsBadge: {
        backgroundColor: '#FFF9C4',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
    },
    pointsText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#F57F17',
    },
    levelBadge: {
        backgroundColor: FarmerColors.primaryGreen + '15',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
    },
    levelText: {
        fontSize: 12,
        fontWeight: '700',
        color: FarmerColors.primaryGreen,
    },
    progressTrack: {
        height: 3,
        backgroundColor: FarmerColors.inputBackground,
        borderRadius: 2,
        marginTop: 8,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: FarmerColors.primaryGreen,
        borderRadius: 2,
    },
});
