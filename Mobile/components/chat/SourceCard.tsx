/**
 * SourceCard — Citation pill for RAG response sources.
 */
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Linking } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FarmerColors } from '@/constants/theme';

interface Source {
    title: string;
    url?: string;
}

interface SourceCardProps {
    sources: Source[];
}

export default function SourceCard({ sources }: SourceCardProps) {
    const { t } = useTranslation();

    const handlePress = (source: Source) => {
        if (source.url && source.url !== '#') {
            Linking.openURL(source.url).catch(() => {
                Alert.alert(t('chat.sourceError'), source.title);
            });
        } else {
            Alert.alert(t('chat.sourceTitle'), `${source.title}\n\n${t('chat.sourcePreview')}`);
        }
    };

    if (!sources || sources.length === 0) return null;

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{t('chat.sources')}</Text>
            <View style={styles.row}>
                {sources.slice(0, 3).map((source, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.pill}
                        onPress={() => handlePress(source)}
                        activeOpacity={0.7}
                        accessibilityRole="link"
                        accessibilityLabel={`${t('chat.openSource')} ${source.title}`}
                    >
                        <Text style={styles.icon}>📄</Text>
                        <Text style={styles.title} numberOfLines={1}>{source.title}</Text>
                        <Text style={styles.arrow}>↗</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
        paddingTop: 4,
        paddingBottom: 8,
    },
    label: {
        fontSize: 11,
        fontWeight: '600',
        color: FarmerColors.textLight,
        marginBottom: 6,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    row: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: FarmerColors.inputBackground,
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 12,
        gap: 4,
        maxWidth: '90%',
        minHeight: 36,
    },
    icon: {
        fontSize: 12,
    },
    title: {
        fontSize: 12,
        fontWeight: '500',
        color: FarmerColors.textDark,
        flexShrink: 1,
    },
    arrow: {
        fontSize: 11,
        color: FarmerColors.primaryGreen,
        fontWeight: '600',
    },
});
