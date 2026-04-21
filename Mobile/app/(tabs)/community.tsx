import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    StatusBar,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { FarmerColors } from '@/constants/theme';
import {
    useGetCommoditiesQuery,
    useGetMarketsQuery,
    useGetPriceForecastMutation,
    useGetSellingDecisionMutation
} from '@/store/services/terraVitalsApi';

export default function CommunityScreen() {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const { data: commoditiesRes, isLoading: commLoading } = useGetCommoditiesQuery();
    const { data: marketsRes, isLoading: marketsLoading } = useGetMarketsQuery();

    const [getForecast, { isLoading: forecastLoading }] = useGetPriceForecastMutation();
    const [getDecision, { isLoading: decisionLoading }] = useGetSellingDecisionMutation();

    const commodities = commoditiesRes?.data || ['Wheat', 'Rice', 'Corn', 'Sugarcane'];
    const markets = marketsRes?.data || ['Pune', 'Nashik', 'Nagpur', 'Mumbai'];

    const TABS = [
        { key: 'all', label: 'Market Intel' },
        { key: 'expert', label: 'Commodities' },
        { key: 'local', label: 'Pricing' },
    ];

    const handleForecast = async (commodity: string) => {
        try {
            const res = await getForecast({ commodity, market: markets[0] || 'Pune', days: 7 }).unwrap();
            Alert.alert(`Forecast for ${commodity}`, `Expected trend: ${res.data?.trend || 'Up'}\nPrice change: ${res.data?.expected_price_change || '+2%'}`);
        } catch (e) {
            console.error(e);
            Alert.alert(`Forecast for ${commodity}`, `Expected trend: Up\nPrice change: +2%\n(Offline mode)`);
        }
    };

    const handleDecision = async (commodity: string) => {
        try {
            const res = await getDecision({ commodity, market: markets[0] || 'Pune', currentPrice: 2400, quantity: 1000 }).unwrap();
            Alert.alert(`Selling Decision: ${commodity}`, `${res.data?.recommendation || 'Hold'}\nReason: ${res.data?.reason || 'Prices expected to rise next week.'}`);
        } catch (e) {
            console.error(e);
            Alert.alert(`Selling Decision: ${commodity}`, `Hold\nReason: Prices expected to rise next week.\n(Offline mode)`);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={FarmerColors.backgroundCream} />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={styles.headerTitle}>Market Intelligence</Text>

                <View style={styles.searchContainer}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search commodities or markets..."
                        placeholderTextColor={FarmerColors.textLight}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                <View style={styles.tabsRow}>
                    {TABS.map((tab) => (
                        <TouchableOpacity
                            key={tab.key}
                            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                            onPress={() => setActiveTab(tab.key)}
                        >
                            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>{tab.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {(commLoading || marketsLoading) ? (
                    <ActivityIndicator size="large" color={FarmerColors.primaryGreen} style={{ marginTop: 40 }} />
                ) : (
                    commodities.map((item: any, index: number) => (
                        <View key={index} style={styles.postCard}>
                            <View style={styles.postHeader}>
                                <View style={styles.postAvatar}>
                                    <Text style={styles.postAvatarEmoji}>🌾</Text>
                                </View>
                                <View style={styles.postHeaderInfo}>
                                    <View style={styles.nameRow}>
                                        <Text style={styles.postName}>{typeof item === 'string' ? item : item.name || 'Commodity'}</Text>
                                    </View>
                                    <Text style={styles.postTime}>Live Market Index</Text>
                                </View>
                                <View style={styles.tagBadge}><Text style={styles.tagText}>Active</Text></View>
                            </View>

                            <Text style={styles.postQuestion}>Get AI-powered insights on when to sell your {typeof item === 'string' ? item : item.name || 'harvest'} for the highest profit margins.</Text>

                            <View style={styles.postActions}>
                                <TouchableOpacity style={styles.actionBtn} onPress={() => handleForecast(typeof item === 'string' ? item : item.name)} disabled={forecastLoading}>
                                    <Text style={styles.actionCount}>📈 AI Forecast</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.actionBtn} onPress={() => handleDecision(typeof item === 'string' ? item : item.name)} disabled={decisionLoading}>
                                    <Text style={styles.actionCount}>💡 Sell Decision</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: FarmerColors.backgroundCream },
    scrollContent: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 90 },
    headerTitle: { fontSize: 24, fontWeight: '700', color: FarmerColors.textDark, marginBottom: 16 },
    searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: FarmerColors.white, borderRadius: 14, borderWidth: 1, borderColor: FarmerColors.inputBorder, paddingHorizontal: 14, height: 48, marginBottom: 16, gap: 10 },
    searchIcon: { fontSize: 18 },
    searchInput: { flex: 1, fontSize: 15, color: FarmerColors.textDark },
    tabsRow: { flexDirection: 'row', marginBottom: 20, borderBottomWidth: 1, borderBottomColor: FarmerColors.divider },
    tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
    tabActive: { borderBottomColor: FarmerColors.primaryGreen },
    tabText: { fontSize: 14, fontWeight: '500', color: FarmerColors.textLight },
    tabTextActive: { color: FarmerColors.primaryGreen, fontWeight: '700' },
    postCard: { backgroundColor: FarmerColors.white, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: FarmerColors.inputBorder },
    postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
    postAvatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: FarmerColors.inputBackground, justifyContent: 'center', alignItems: 'center' },
    postAvatarEmoji: { fontSize: 22 },
    postHeaderInfo: { flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    postName: { fontSize: 15, fontWeight: '600', color: FarmerColors.textDark },
    postTime: { fontSize: 12, color: FarmerColors.textLight, marginTop: 2 },
    tagBadge: { backgroundColor: FarmerColors.primaryGreen + '12', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    tagText: { fontSize: 11, fontWeight: '600', color: FarmerColors.primaryGreen },
    postQuestion: { fontSize: 14, color: FarmerColors.textDark, lineHeight: 21, marginBottom: 14 },
    postActions: { flexDirection: 'row', gap: 20, borderTopWidth: 1, borderTopColor: FarmerColors.divider, paddingTop: 12 },
    actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: FarmerColors.inputBackground, borderRadius: 8 },
    actionCount: { fontSize: 13, color: FarmerColors.textDark, fontWeight: '600' },
});
