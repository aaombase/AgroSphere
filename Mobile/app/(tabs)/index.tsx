/**
 * DashboardScreen — Enhanced home screen with gamification, scheduler, and camera.
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FarmerColors } from '@/constants/theme';
import AnimatedProgressBar from '@/components/AnimatedProgressBar';
import CameraCapture from '@/components/CameraCapture';
import { getGamificationState, type GamificationState } from '@/services/gamificationService';
import { getTasksForDate, type FarmTask } from '@/services/schedulerService';
import { type CapturedImage } from '@/services/cameraService';
import { useGetLatestSensorDataQuery, useGetHardwareStatusQuery } from '@/store/services/iotIntegrationApi';
import { useGetAlertsQuery } from '@/store/services/terraVitalsApi';

export default function DashboardScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [gamification, setGamification] = useState<GamificationState | null>(null);
  const [todayTasks, setTodayTasks] = useState<FarmTask[]>([]);
  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState<CapturedImage | null>(null);

  // Live backend data
  const { data: sensorResponse } = useGetLatestSensorDataQuery(undefined, { pollingInterval: 30000 });
  const { data: alertsResponse } = useGetAlertsQuery({ page: 1, limit: 5 });
  const { data: hardwareResponse } = useGetHardwareStatusQuery(undefined, { pollingInterval: 60000 });

  const sensorData = sensorResponse?.data;
  const alerts = alertsResponse?.data || [];
  const hardwareStatus = hardwareResponse?.hardware?.available ?? false;

  const loadData = useCallback(async () => {
    try {
      const [gState, tasks] = await Promise.all([
        getGamificationState(),
        getTasksForDate(new Date().toISOString().split('T')[0]),
      ]);
      setGamification(gState);
      setTodayTasks(tasks);
    } catch (e) {
      console.error('[Dashboard] Load error:', e);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleImageCaptured = (image: CapturedImage) => {
    setCapturedImage(image);
    // Future: send to AI disease detection
  };

  const QUICK_ACTIONS = [
    { emoji: '📅', title: 'Schedule', subtitle: 'Farm tasks', color: '#E8F5E9', onPress: () => router.push('/scheduler') },
    { emoji: '💰', title: t('dashboard.marketPrices'), subtitle: t('dashboard.marketPricesSub'), color: '#FFF3E0', onPress: () => router.push('/(tabs)/advice') },
    { emoji: '📷', title: 'Crop Scan', subtitle: 'Disease detection', color: '#E3F2FD', onPress: () => setShowCamera(true) },
    { emoji: '🌱', title: 'My Fields', subtitle: 'Soil & crops', color: '#F3E5F5', onPress: () => router.push('/(tabs)/fields') },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={FarmerColors.backgroundCream} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{t('dashboard.goodMorning')}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={styles.farmName}>{t('dashboard.farmName')}</Text>
              <View style={[styles.hardwareBadge, { backgroundColor: hardwareStatus ? '#E8F5E9' : '#FFEBEE' }]}>
                <Text style={{ fontSize: 10 }}>{hardwareStatus ? '🟢' : '🔴'}</Text>
                <Text style={[styles.hardwareText, { color: hardwareStatus ? '#2E7D32' : '#C62828' }]}>
                  {hardwareStatus ? 'Sensors Online' : 'Sensors Offline'}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.push('/(tabs)/advice')}>
              <Text style={styles.iconEmoji}>🔔</Text>
              {alerts.length > 0 && <View style={styles.notifDot} />}
            </TouchableOpacity>
            <TouchableOpacity style={styles.avatarButton} onPress={() => router.push('/(tabs)/profile')}>
              <Text style={styles.avatarEmoji}>👨‍🌾</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Gamification Card */}
        {gamification && (
          <View style={styles.gamificationCard}>
            <View style={styles.gamificationHeader}>
              <Text style={styles.gamificationTitle}>🏆 Your Progress</Text>
              <View style={styles.streakBadge}>
                <Text style={styles.streakText}>🔥 {gamification.streak} day streak</Text>
              </View>
            </View>
            <AnimatedProgressBar
              progress={gamification.levelProgress}
              level={gamification.level}
              points={gamification.points}
              label="Next level"
            />
            {/* Earned badges */}
            <View style={styles.badgesRow}>
              {gamification.badges
                .filter((b) => b.earned)
                .slice(0, 4)
                .map((badge) => (
                  <View key={badge.id} style={styles.badgeItem}>
                    <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
                  </View>
                ))}
              {gamification.badges.filter((b) => b.earned).length === 0 && (
                <Text style={styles.noBadges}>Complete tasks to earn badges!</Text>
              )}
            </View>
          </View>
        )}

        {/* Weather Widget */}
        <View style={styles.weatherCard}>
          <View style={styles.weatherTop}>
            <View>
              <Text style={styles.weatherTemp}>{sensorData ? `${Math.round(sensorData.temperature_celsius)}°C` : '--°C'}</Text>
              <Text style={styles.weatherLocation}>{t('dashboard.weatherLocation')}</Text>
            </View>
            <Text style={styles.weatherEmoji}>⛅</Text>
          </View>
          <View style={styles.weatherDivider} />
          {alerts.length > 0 && (
            <View style={styles.weatherAlert}>
              <Text style={styles.alertIcon}>⚠️</Text>
              <Text style={styles.alertText}>{alerts[0].title || t('dashboard.rainAlert')}</Text>
            </View>
          )}
          <View style={styles.weatherDetails}>
            <View style={styles.weatherDetail}>
              <Text style={styles.detailLabel}>{t('dashboard.humidity')}</Text>
              <Text style={styles.detailValue}>{sensorData ? `${Math.round(sensorData.humidity_percent)}%` : '--%'}</Text>
            </View>
            <View style={styles.weatherDetailDivider} />
            <View style={styles.weatherDetail}>
              <Text style={styles.detailLabel}>pH</Text>
              <Text style={styles.detailValue}>{sensorData ? sensorData.ph.toFixed(1) : '--'}</Text>
            </View>
            <View style={styles.weatherDetailDivider} />
            <View style={styles.weatherDetail}>
              <Text style={styles.detailLabel}>{t('dashboard.soilMoisture')}</Text>
              <Text style={styles.detailValue}>{sensorData ? `${Math.round(sensorData.soil_moisture_percent)}%` : '--%'}</Text>
            </View>
          </View>
        </View>

        {/* Today's Tasks */}
        {todayTasks.length > 0 && (
          <View style={styles.todaySection}>
            <View style={styles.todayHeader}>
              <Text style={styles.sectionTitle}>📋 Today's Tasks</Text>
              <TouchableOpacity onPress={() => router.push('/scheduler')}>
                <Text style={styles.viewAll}>View All →</Text>
              </TouchableOpacity>
            </View>
            {todayTasks.slice(0, 3).map((task) => (
              <View key={task.id} style={styles.taskMini}>
                <View style={[styles.taskDot, task.completed && styles.taskDotDone]} />
                <Text style={[styles.taskMiniText, task.completed && styles.taskMiniDone]}>
                  {task.title}
                </Text>
                {task.time && <Text style={styles.taskMiniTime}>{task.time}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>{t('dashboard.quickActions')}</Text>
        <View style={styles.actionsGrid}>
          {QUICK_ACTIONS.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.actionCard, { backgroundColor: action.color }]}
              activeOpacity={0.7}
              onPress={action.onPress}
            >
              <Text style={styles.actionEmoji}>{action.emoji}</Text>
              <Text style={styles.actionTitle}>{action.title}</Text>
              <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Activity */}
        {alerts.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>{t('dashboard.recentActivity')}</Text>
            <View style={styles.activityCard}>
              {alerts.slice(0, 3).map((alert, idx) => (
                <React.Fragment key={alert._id || idx}>
                  {idx > 0 && <View style={styles.activityDivider} />}
                  <View style={styles.activityItem}>
                    <View style={styles.activityIcon}>
                      <Text>{alert.severity === 'high' ? '🔴' : alert.severity === 'medium' ? '🟡' : '🟢'}</Text>
                    </View>
                    <View style={styles.activityContent}>
                      <Text style={styles.activityTitle}>{alert.title}</Text>
                      <Text style={styles.activityTime}>{alert.message?.substring(0, 50) || ''}</Text>
                    </View>
                    <Text style={[styles.activityBadge, alert.severity === 'high' && styles.activityBadgeWarning]}>
                      {alert.severity}
                    </Text>
                  </View>
                </React.Fragment>
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>

      {/* Camera Capture Modal */}
      <CameraCapture
        visible={showCamera}
        onClose={() => setShowCamera(false)}
        onImageCaptured={handleImageCaptured}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: FarmerColors.backgroundCream },
  scrollContent: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  greeting: { fontSize: 16, color: FarmerColors.textMuted, marginBottom: 2 },
  farmName: { fontSize: 22, fontWeight: '700', color: FarmerColors.textDark },
  headerIcons: { flexDirection: 'row', gap: 12 },
  iconButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: FarmerColors.white, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: FarmerColors.inputBorder },
  iconEmoji: { fontSize: 20 },
  notifDot: { position: 'absolute', top: 8, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: FarmerColors.error },
  avatarButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: FarmerColors.primaryGreen + '20', justifyContent: 'center', alignItems: 'center' },
  avatarEmoji: { fontSize: 22 },
  hardwareBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 },
  hardwareText: { fontSize: 10, fontWeight: '700' },

  // Gamification
  gamificationCard: { backgroundColor: FarmerColors.white, borderRadius: 20, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: FarmerColors.inputBorder },
  gamificationHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  gamificationTitle: { fontSize: 16, fontWeight: '700', color: FarmerColors.textDark },
  streakBadge: { backgroundColor: '#FFF3E0', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  streakText: { fontSize: 12, fontWeight: '600', color: '#E65100' },
  badgesRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  badgeItem: { width: 36, height: 36, borderRadius: 18, backgroundColor: FarmerColors.inputBackground, justifyContent: 'center', alignItems: 'center' },
  badgeEmoji: { fontSize: 18 },
  noBadges: { fontSize: 12, color: FarmerColors.textLight, fontStyle: 'italic' },

  // Weather
  weatherCard: { backgroundColor: FarmerColors.white, borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: FarmerColors.cardShadow, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 4, borderWidth: 1, borderColor: FarmerColors.inputBorder },
  weatherTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  weatherTemp: { fontSize: 36, fontWeight: '800', color: FarmerColors.textDark },
  weatherLocation: { fontSize: 14, color: FarmerColors.textMuted, marginTop: 2 },
  weatherEmoji: { fontSize: 52 },
  weatherDivider: { height: 1, backgroundColor: FarmerColors.divider, marginVertical: 12 },
  weatherAlert: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: FarmerColors.warning + '15', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, marginBottom: 14, gap: 8 },
  alertIcon: { fontSize: 16 },
  alertText: { flex: 1, fontSize: 13, color: FarmerColors.secondaryBrown, lineHeight: 18, fontWeight: '500' },
  weatherDetails: { flexDirection: 'row', justifyContent: 'space-between' },
  weatherDetail: { flex: 1, alignItems: 'center' },
  weatherDetailDivider: { width: 1, backgroundColor: FarmerColors.divider },
  detailLabel: { fontSize: 12, color: FarmerColors.textLight, marginBottom: 4 },
  detailValue: { fontSize: 16, fontWeight: '700', color: FarmerColors.textDark },

  // Today's Tasks
  todaySection: { backgroundColor: FarmerColors.white, borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: FarmerColors.inputBorder },
  todayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  viewAll: { fontSize: 13, fontWeight: '600', color: FarmerColors.primaryGreen },
  taskMini: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  taskDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: FarmerColors.primaryGreen },
  taskDotDone: { backgroundColor: FarmerColors.primaryGreen },
  taskMiniText: { flex: 1, fontSize: 14, fontWeight: '500', color: FarmerColors.textDark },
  taskMiniDone: { textDecorationLine: 'line-through', color: FarmerColors.textLight },
  taskMiniTime: { fontSize: 12, color: FarmerColors.textMuted },

  // Actions
  sectionTitle: { fontSize: 18, fontWeight: '700', color: FarmerColors.textDark, marginBottom: 14 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 28 },
  actionCard: { width: '47%', borderRadius: 16, padding: 18, minHeight: 120 },
  actionEmoji: { fontSize: 32, marginBottom: 10 },
  actionTitle: { fontSize: 16, fontWeight: '700', color: FarmerColors.textDark, marginBottom: 2 },
  actionSubtitle: { fontSize: 13, color: FarmerColors.textMuted },

  // Activity
  activityCard: { backgroundColor: FarmerColors.white, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: FarmerColors.inputBorder, marginBottom: 16 },
  activityItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  activityIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: FarmerColors.inputBackground, justifyContent: 'center', alignItems: 'center' },
  activityContent: { flex: 1 },
  activityTitle: { fontSize: 14, fontWeight: '600', color: FarmerColors.textDark },
  activityTime: { fontSize: 12, color: FarmerColors.textLight, marginTop: 2 },
  activityDivider: { height: 1, backgroundColor: FarmerColors.divider, marginVertical: 4 },
  activityBadge: { fontSize: 12, fontWeight: '600', color: FarmerColors.primaryGreen, backgroundColor: FarmerColors.primaryGreen + '15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' },
  activityBadgeWarning: { color: '#E65100', backgroundColor: '#FFF3E0' },
  activityBadgeSuccess: { color: FarmerColors.primaryGreen, backgroundColor: '#E8F5E9' },
});
