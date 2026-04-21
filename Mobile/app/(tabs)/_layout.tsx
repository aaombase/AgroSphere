import { Tabs } from 'expo-router';
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path, Circle as SvgCircle } from 'react-native-svg';

import { HapticTab } from '@/components/haptic-tab';
import { FarmerColors } from '@/constants/theme';
import CameraCapture from '@/components/CameraCapture';
import { type CapturedImage } from '@/services/cameraService';

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return <Text style={[styles.tabEmoji, focused && styles.tabEmojiActive]}>{emoji}</Text>;
}

function CameraIcon() {
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
      <Path
        d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2v11z"
        stroke="#FFFFFF"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <SvgCircle cx={12} cy={13} r={4} stroke="#FFFFFF" strokeWidth={1.8} fill="none" />
    </Svg>
  );
}

export default function TabLayout() {
  const { t } = useTranslation();
  const [cameraVisible, setCameraVisible] = useState(false);

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: FarmerColors.primaryGreen,
          tabBarInactiveTintColor: FarmerColors.textLight,
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarStyle: {
            backgroundColor: FarmerColors.white,
            borderTopColor: FarmerColors.divider,
            height: 65,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarLabel: 'Home',
            tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="advice"
          options={{
            title: 'Chat',
            tabBarLabel: 'Chat',
            tabBarIcon: ({ focused }) => <TabIcon emoji="💬" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="camera"
          options={{
            title: 'Scan',
            tabBarLabel: () => null,
            tabBarIcon: () => null,
            tabBarButton: () => (
              <View style={styles.cameraSlot}>
                <TouchableOpacity
                  style={styles.cameraBubble}
                  onPress={() => setCameraVisible(true)}
                  activeOpacity={0.8}
                >
                  <CameraIcon />
                </TouchableOpacity>
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="map"
          options={{
            title: 'Map',
            tabBarLabel: 'Map',
            tabBarIcon: ({ focused }) => <TabIcon emoji="🗺️" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: t('profile.title'),
            tabBarLabel: t('profile.title'),
            tabBarIcon: ({ focused }) => <TabIcon emoji="👤" focused={focused} />,
          }}
        />
        {/* Hidden tabs */}
        <Tabs.Screen name="fields" options={{ href: null }} />
        <Tabs.Screen name="community" options={{ href: null }} />
        <Tabs.Screen name="expenses" options={{ href: null }} />
      </Tabs>

      {/* Camera tray — overlays on top of current screen, no navigation */}
      <CameraCapture
        visible={cameraVisible}
        onClose={() => setCameraVisible(false)}
        onImageCaptured={(img: CapturedImage) => {
          console.log('Captured image:', img.uri);
          setCameraVisible(false);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  tabEmoji: {
    fontSize: 22,
    opacity: 0.5,
  },
  tabEmojiActive: {
    opacity: 1,
  },
  cameraSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBubble: {
    position: 'absolute',
    bottom: 8,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: FarmerColors.primaryGreen,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: FarmerColors.primaryGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
});
