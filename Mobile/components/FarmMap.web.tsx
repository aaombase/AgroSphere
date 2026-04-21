import React from "react";
import { StyleSheet, View, Text } from "react-native";
import { FarmerColors } from '@/constants/theme';

export default function FarmMap() {
    return (
        <View style={styles.container}>
            <Text style={styles.emoji}>🗺️</Text>
            <Text style={styles.title}>Map View</Text>
            <Text style={styles.subtitle}>
                The interactive map is only available on iOS and Android. Please use the mobile app to view the farm map.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: FarmerColors.backgroundCream,
        padding: 24,
    },
    emoji: {
        fontSize: 64,
        marginBottom: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: FarmerColors.textDark,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: FarmerColors.textMuted,
        textAlign: 'center',
        lineHeight: 24,
    },
});
