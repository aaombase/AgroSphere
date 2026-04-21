import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    Modal,
    ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FarmerColors } from '@/constants/theme';
import { SUPPORTED_LANGUAGES, changeAppLanguage } from '@/i18n';
import { useAuth } from '@/context/AuthContext';
import { useGetMyFarmQuery } from '@/store/services/terraVitalsApi';

export default function ProfileScreen() {
    const { t, i18n } = useTranslation();
    const { logout, userProfile, refreshProfile } = useAuth();
    const { data: farmResponse } = useGetMyFarmQuery();
    const [showLangModal, setShowLangModal] = useState(false);

    const farm = farmResponse?.data;
    const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === i18n.language) || SUPPORTED_LANGUAGES[0];

    useEffect(() => {
        refreshProfile();
    }, []);

    const handleLanguageChange = async (langCode: string) => {
        await changeAppLanguage(langCode);
        setShowLangModal(false);
    };

    const handleLogout = async () => {
        await logout();
        router.replace('/login');
    };

    const MENU_ITEMS = [
        { emoji: '🌍', title: t('profile.language'), subtitle: currentLang.nativeLabel, onPress: () => setShowLangModal(true) },
        { emoji: '📍', title: t('profile.farmLocation'), subtitle: farm ? `${farm.location.village}, ${farm.location.district}` : 'Not set' },
        { emoji: '🔔', title: t('profile.notifications'), subtitle: t('profile.enabled') },
        { emoji: '📊', title: t('profile.dataAnalytics'), subtitle: t('profile.viewReports') },
        { emoji: '🛡️', title: t('profile.privacy'), subtitle: t('profile.manageSettings') },
        { emoji: '❓', title: t('profile.helpSupport'), subtitle: t('profile.faqContact') },
        { emoji: '📝', title: t('profile.terms'), subtitle: '' },
        { emoji: '⭐', title: t('profile.rateApp'), subtitle: '' },
    ];

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={FarmerColors.backgroundCream} />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={styles.headerTitle}>{t('profile.title')}</Text>

                <View style={styles.userCard}>
                    <View style={styles.avatarLarge}><Text style={styles.avatarEmoji}>👨‍🌾</Text></View>
                    <View style={styles.userInfo}>
                        <Text style={styles.userName}>{userProfile?.name || 'Farmer'}</Text>
                        <Text style={styles.userEmail}>{userProfile?.email || '--'}</Text>
                        <Text style={styles.userFarm}>🌾 {farm?.name || 'No farm yet'}</Text>
                    </View>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{farm ? '1' : '0'}</Text>
                        <Text style={styles.statLabel}>{t('profile.fields')}</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{farm ? farm.area.toString() : '--'}</Text>
                        <Text style={styles.statLabel}>{t('profile.acres')}</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{farm?.crops?.length || 0}</Text>
                        <Text style={styles.statLabel}>Crops</Text>
                    </View>
                </View>

                <View style={styles.menuContainer}>
                    {MENU_ITEMS.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.menuItem}
                            activeOpacity={0.6}
                            onPress={item.onPress}
                        >
                            <Text style={styles.menuEmoji}>{item.emoji}</Text>
                            <View style={styles.menuTextContainer}>
                                <Text style={styles.menuTitle}>{item.title}</Text>
                                {item.subtitle ? <Text style={styles.menuSubtitle}>{item.subtitle}</Text> : null}
                            </View>
                            <Text style={styles.menuArrow}>›</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <TouchableOpacity style={styles.logoutButton} activeOpacity={0.7} onPress={handleLogout}>
                    <Text style={styles.logoutText}>{t('profile.logOut')}</Text>
                </TouchableOpacity>

                <Text style={styles.version}>{t('profile.version')}</Text>
            </ScrollView>

            {/* Language Selection Modal */}
            <Modal
                visible={showLangModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowLangModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowLangModal(false)}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>{t('profile.language')}</Text>
                        <View style={styles.modalDivider} />
                        {SUPPORTED_LANGUAGES.map((lang) => (
                            <TouchableOpacity
                                key={lang.code}
                                style={[
                                    styles.langOption,
                                    i18n.language === lang.code && styles.langOptionActive,
                                ]}
                                onPress={() => handleLanguageChange(lang.code)}
                                activeOpacity={0.7}
                            >
                                <View style={styles.langOptionLeft}>
                                    <Text style={styles.langNativeLabel}>{lang.nativeLabel}</Text>
                                    <Text style={styles.langEnLabel}>{lang.label}</Text>
                                </View>
                                {i18n.language === lang.code && (
                                    <Text style={styles.langCheck}>✓</Text>
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: FarmerColors.backgroundCream },
    scrollContent: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 40 },
    headerTitle: { fontSize: 24, fontWeight: '700', color: FarmerColors.textDark, marginBottom: 20 },
    userCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: FarmerColors.white, borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: FarmerColors.inputBorder, gap: 14 },
    avatarLarge: { width: 60, height: 60, borderRadius: 30, backgroundColor: FarmerColors.primaryGreen + '20', justifyContent: 'center', alignItems: 'center' },
    avatarEmoji: { fontSize: 32 },
    userInfo: { flex: 1 },
    userName: { fontSize: 18, fontWeight: '700', color: FarmerColors.textDark },
    userEmail: { fontSize: 13, color: FarmerColors.textMuted, marginTop: 2 },
    userFarm: { fontSize: 13, color: FarmerColors.primaryGreen, marginTop: 4, fontWeight: '500' },
    editButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 1.5, borderColor: FarmerColors.primaryGreen },
    editText: { fontSize: 13, fontWeight: '600', color: FarmerColors.primaryGreen },
    statsRow: { flexDirection: 'row', backgroundColor: FarmerColors.white, borderRadius: 16, padding: 18, marginBottom: 24, borderWidth: 1, borderColor: FarmerColors.inputBorder },
    statItem: { flex: 1, alignItems: 'center' },
    statValue: { fontSize: 22, fontWeight: '800', color: FarmerColors.primaryGreen },
    statLabel: { fontSize: 12, color: FarmerColors.textMuted, marginTop: 4 },
    statDivider: { width: 1, backgroundColor: FarmerColors.divider },
    menuContainer: { backgroundColor: FarmerColors.white, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: FarmerColors.inputBorder, marginBottom: 24 },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: FarmerColors.divider, gap: 14 },
    menuEmoji: { fontSize: 22 },
    menuTextContainer: { flex: 1 },
    menuTitle: { fontSize: 15, fontWeight: '600', color: FarmerColors.textDark },
    menuSubtitle: { fontSize: 12, color: FarmerColors.textLight, marginTop: 2 },
    menuArrow: { fontSize: 22, color: FarmerColors.textLight, fontWeight: '300' },
    logoutButton: { borderWidth: 1.5, borderColor: FarmerColors.error, borderRadius: 14, height: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    logoutText: { fontSize: 16, fontWeight: '600', color: FarmerColors.error },
    version: { textAlign: 'center', fontSize: 12, color: FarmerColors.textLight },

    // Language Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
    modalContent: { backgroundColor: FarmerColors.white, borderRadius: 20, width: '100%', paddingVertical: 24, paddingHorizontal: 20 },
    modalTitle: { fontSize: 20, fontWeight: '700', color: FarmerColors.textDark, textAlign: 'center', marginBottom: 8 },
    modalDivider: { height: 1, backgroundColor: FarmerColors.divider, marginBottom: 8 },
    langOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, paddingHorizontal: 12, borderRadius: 12, marginVertical: 2 },
    langOptionActive: { backgroundColor: FarmerColors.primaryGreen + '12' },
    langOptionLeft: {},
    langNativeLabel: { fontSize: 17, fontWeight: '600', color: FarmerColors.textDark },
    langEnLabel: { fontSize: 13, color: FarmerColors.textMuted, marginTop: 2 },
    langCheck: { fontSize: 20, fontWeight: '700', color: FarmerColors.primaryGreen },
});
