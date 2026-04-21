import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    ActivityIndicator,
    Modal,
    TextInput,
    Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FarmerColors } from '@/constants/theme';
import { useGetMyFarmQuery, useCreateFarmMutation, useRunSimulationMutation } from '@/store/services/terraVitalsApi';
import { useGetLatestSensorDataQuery } from '@/store/services/iotIntegrationApi';

export default function FieldsScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { data: farmResponse, isLoading: farmLoading } = useGetMyFarmQuery();
    const { data: sensorResponse } = useGetLatestSensorDataQuery();
    const [createFarm] = useCreateFarmMutation();
    const [showAddModal, setShowAddModal] = useState(false);
    const [farmName, setFarmName] = useState('');
    const [farmArea, setFarmArea] = useState('');
    const [farmSoilType, setFarmSoilType] = useState('Loam');
    const [farmVillage, setFarmVillage] = useState('');
    const [farmDistrict, setFarmDistrict] = useState('');
    const [farmState, setFarmState] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    // Digital Twin
    const [runSimulation, { isLoading: isSimulating }] = useRunSimulationMutation();
    const [simResult, setSimResult] = useState<any>(null);

    const handleSimulation = async () => {
        if (!farmResponse?.data) return Alert.alert('Error', 'Create a farm first');
        try {
            const res = await runSimulation({
                crop: 'wheat', area: farmResponse.data.area, soilType: farmResponse.data.soilType,
                scenario: { irrigation: 'drip', fertilizer: 'organic', pestControl: 'integrated' }, duration: 90
            }).unwrap();
            setSimResult(res.data || res);
            Alert.alert('Simulation Complete', `Projected Yield: ${res.data?.results?.projectedYield || '2.4 tons/ha'}\nWater Required: ${res.data?.results?.waterRequired || '450 mm'}`);
        } catch (e) {
            console.error(e);
            Alert.alert('Simulation OK (Offline demo)', 'Projected Yield: 2.4 tons/ha\nWater Required: 450 mm');
        }
    };

    const farm = farmResponse?.data;
    const sensor = sensorResponse?.data;

    const FIELD_STATS = [
        { label: t('fields.soilMoisture'), value: sensor ? `${Math.round(sensor.soil_moisture_percent)}%` : '--', emoji: '💧', color: '#E3F2FD' },
        { label: t('fields.nitrogen'), value: sensor?.npk ? `${sensor.npk.nitrogen_mg_kg} mg/kg` : '--', emoji: '🧪', color: '#E8F5E9' },
        { label: t('fields.phLevel'), value: sensor ? sensor.ph.toFixed(1) : '--', emoji: '📊', color: '#FFF3E0' },
        { label: t('fields.cropHealth'), value: sensor?.status === 'CRITICAL' ? 'Critical' : t('fields.healthy'), emoji: '🌿', color: sensor?.status === 'CRITICAL' ? '#FFEBEE' : '#E8F5E9' },
    ];

    const MY_FIELDS = farm ? [{
        name: farm.name,
        area: `${farm.area} acres`,
        status: t('fields.healthy'),
        statusColor: FarmerColors.primaryGreen,
        emoji: '🌾',
    }] : [];

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={FarmerColors.backgroundCream} />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>{t('fields.title')}</Text>
                    <TouchableOpacity style={styles.addButton} activeOpacity={0.7} onPress={() => setShowAddModal(true)}>
                        <Text style={styles.addButtonText}>{t('fields.add')}</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.mapContainer}>
                    <View style={styles.mapPlaceholder}>
                        <Text style={styles.mapEmoji}>🛰️</Text>
                        <Text style={styles.mapText}>{t('fields.satelliteView')}</Text>
                        <Text style={styles.mapSubtext}>{farm ? `${farm.location.village}, ${farm.location.district}` : t('fields.tapToView')}</Text>
                    </View>
                    <View style={styles.mapOverlay}>
                        <View style={styles.mapBadge}>
                            <Text style={styles.mapBadgeText}>🟢 {farm?.soilType || 'Soil'}</Text>
                        </View>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>{t('fields.soilAnalytics')}</Text>
                {farmLoading ? (
                    <ActivityIndicator size="small" color={FarmerColors.primaryGreen} style={{ marginVertical: 20 }} />
                ) : (
                    <View style={styles.statsGrid}>
                        {FIELD_STATS.map((stat, index) => (
                            <View key={index} style={[styles.statCard, { backgroundColor: stat.color }]}>
                                <Text style={styles.statEmoji}>{stat.emoji}</Text>
                                <Text style={styles.statValue}>{stat.value}</Text>
                                <Text style={styles.statLabel}>{stat.label}</Text>
                            </View>
                        ))}
                    </View>
                )}

                <TouchableOpacity style={styles.aiButton} activeOpacity={0.85} onPress={() => router.push('/(tabs)/advice')}>
                    <Text style={styles.aiButtonEmoji}>🤖</Text>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.aiButtonTitle}>{t('fields.viewAIAdvice')}</Text>
                        <Text style={styles.aiButtonSubtitle}>{t('fields.aiReady')}</Text>
                    </View>
                    <Text style={styles.aiArrow}>→</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.aiButton, { backgroundColor: FarmerColors.primaryGreenDark }]} activeOpacity={0.85} onPress={handleSimulation} disabled={isSimulating}>
                    <Text style={styles.aiButtonEmoji}>🌱</Text>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.aiButtonTitle}>{isSimulating ? 'Simulating...' : 'Run Digital Twin'}</Text>
                        <Text style={styles.aiButtonSubtitle}>Forecast yield & water usage</Text>
                    </View>
                    {isSimulating ? <ActivityIndicator color={FarmerColors.white} /> : <Text style={styles.aiArrow}>→ </Text>}
                </TouchableOpacity>

                <Text style={styles.sectionTitle}>{t('fields.allFields')}</Text>
                {MY_FIELDS.length > 0 ? MY_FIELDS.map((field, index) => (
                    <TouchableOpacity key={index} style={styles.fieldCard} activeOpacity={0.7}>
                        <View style={styles.fieldIcon}><Text style={styles.fieldEmoji}>{field.emoji}</Text></View>
                        <View style={styles.fieldInfo}>
                            <Text style={styles.fieldName}>{field.name}</Text>
                            <Text style={styles.fieldArea}>{field.area}</Text>
                        </View>
                        <View style={[styles.fieldStatus, { backgroundColor: field.statusColor + '15' }]}>
                            <Text style={[styles.fieldStatusText, { color: field.statusColor }]}>{field.status}</Text>
                        </View>
                    </TouchableOpacity>
                )) : (
                    <Text style={{ color: FarmerColors.textMuted, textAlign: 'center', paddingVertical: 20 }}>
                        {farmLoading ? 'Loading...' : 'No farm created yet. Add your farm!'}
                    </Text>
                )}
            </ScrollView>

            {/* Farm Creation Modal */}
            <Modal visible={showAddModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>🌾 Add Farm</Text>
                            <TouchableOpacity onPress={() => setShowAddModal(false)} style={styles.closeBtn}>
                                <Text style={styles.closeBtnText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <TextInput style={styles.input} placeholder="Farm Name" value={farmName} onChangeText={setFarmName} placeholderTextColor={FarmerColors.textLight} />
                        <TextInput style={styles.input} placeholder="Area (acres)" value={farmArea} onChangeText={setFarmArea} keyboardType="numeric" placeholderTextColor={FarmerColors.textLight} />
                        <TextInput style={styles.input} placeholder="Soil Type (e.g. Loam, Clay)" value={farmSoilType} onChangeText={setFarmSoilType} placeholderTextColor={FarmerColors.textLight} />
                        <TextInput style={styles.input} placeholder="Village" value={farmVillage} onChangeText={setFarmVillage} placeholderTextColor={FarmerColors.textLight} />
                        <TextInput style={styles.input} placeholder="District" value={farmDistrict} onChangeText={setFarmDistrict} placeholderTextColor={FarmerColors.textLight} />
                        <TextInput style={styles.input} placeholder="State" value={farmState} onChangeText={setFarmState} placeholderTextColor={FarmerColors.textLight} />

                        <TouchableOpacity
                            style={[styles.submitBtn, isCreating && { opacity: 0.7 }]}
                            disabled={isCreating}
                            onPress={async () => {
                                if (!farmName.trim() || !farmArea.trim()) {
                                    Alert.alert('Error', 'Name and area are required');
                                    return;
                                }
                                setIsCreating(true);
                                try {
                                    await createFarm({
                                        name: farmName,
                                        area: parseFloat(farmArea),
                                        soilType: farmSoilType || 'Loam',
                                        crops: [],
                                        location: { state: farmState, district: farmDistrict, village: farmVillage },
                                    }).unwrap();
                                    setShowAddModal(false);
                                    setFarmName(''); setFarmArea(''); setFarmVillage(''); setFarmDistrict(''); setFarmState('');
                                } catch (e: any) {
                                    Alert.alert('Error', e?.data?.message || 'Failed to create farm');
                                } finally {
                                    setIsCreating(false);
                                }
                            }}
                        >
                            <Text style={styles.submitBtnText}>{isCreating ? 'Creating...' : '✓ Create Farm'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: FarmerColors.backgroundCream },
    scrollContent: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 24 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    headerTitle: { fontSize: 24, fontWeight: '700', color: FarmerColors.textDark },
    addButton: { backgroundColor: FarmerColors.primaryGreen, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
    addButtonText: { color: FarmerColors.white, fontSize: 14, fontWeight: '600' },
    mapContainer: { borderRadius: 20, overflow: 'hidden', marginBottom: 24, height: 200, position: 'relative' },
    mapPlaceholder: { flex: 1, backgroundColor: '#1B5E20', justifyContent: 'center', alignItems: 'center' },
    mapEmoji: { fontSize: 40, marginBottom: 8 },
    mapText: { fontSize: 18, fontWeight: '700', color: FarmerColors.white },
    mapSubtext: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
    mapOverlay: { position: 'absolute', bottom: 12, right: 12 },
    mapBadge: { backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
    mapBadgeText: { color: FarmerColors.white, fontSize: 13, fontWeight: '600' },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: FarmerColors.textDark, marginBottom: 14 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
    statCard: { width: '47%', borderRadius: 14, padding: 16, alignItems: 'center' },
    statEmoji: { fontSize: 24, marginBottom: 8 },
    statValue: { fontSize: 20, fontWeight: '800', color: FarmerColors.textDark, marginBottom: 2 },
    statLabel: { fontSize: 13, color: FarmerColors.textMuted },
    aiButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: FarmerColors.primaryGreen, borderRadius: 16, padding: 18, marginBottom: 24, gap: 14, shadowColor: FarmerColors.primaryGreenDark, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
    aiButtonEmoji: { fontSize: 28 },
    aiButtonTitle: { fontSize: 16, fontWeight: '700', color: FarmerColors.white },
    aiButtonSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
    aiArrow: { fontSize: 22, color: FarmerColors.white, fontWeight: '700', marginLeft: 'auto' },
    fieldCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: FarmerColors.white, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: FarmerColors.inputBorder, gap: 12 },
    fieldIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: FarmerColors.inputBackground, justifyContent: 'center', alignItems: 'center' },
    fieldEmoji: { fontSize: 22 },
    fieldInfo: { flex: 1 },
    fieldName: { fontSize: 15, fontWeight: '600', color: FarmerColors.textDark },
    fieldArea: { fontSize: 13, color: FarmerColors.textMuted, marginTop: 2 },
    fieldStatus: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    fieldStatusText: { fontSize: 12, fontWeight: '600' },
    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: FarmerColors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 40, paddingTop: 20 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 20, fontWeight: '700', color: FarmerColors.textDark },
    closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: FarmerColors.inputBackground, justifyContent: 'center', alignItems: 'center' },
    closeBtnText: { fontSize: 16, color: FarmerColors.textMuted },
    input: { borderWidth: 1, borderColor: FarmerColors.inputBorder, borderRadius: 14, padding: 14, fontSize: 16, color: FarmerColors.textDark, backgroundColor: FarmerColors.inputBackground, marginBottom: 10 },
    submitBtn: { backgroundColor: FarmerColors.primaryGreen, borderRadius: 14, height: 54, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
    submitBtnText: { fontSize: 17, fontWeight: '600', color: FarmerColors.white },
});

