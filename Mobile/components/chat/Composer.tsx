/**
 * Composer — Bottom input area with send button, quick templates, attach.
 */
import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
} from 'react-native';
import Animated, { useAnimatedKeyboard, useAnimatedStyle } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useSendBounce } from '@/hooks/useChatAnimations';
import { FarmerColors } from '@/constants/theme';

interface ComposerProps {
    onSend: (text: string) => void;
    disabled?: boolean;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function Composer({ onSend, disabled }: ComposerProps) {
    const { t } = useTranslation();
    const [text, setText] = useState('');
    const inputRef = useRef<TextInput>(null);
    const { animStyle: sendAnimStyle, bounce } = useSendBounce();

    const keyboard = useAnimatedKeyboard();
    const composerAnim = useAnimatedStyle(() => ({
        transform: [{ translateY: -keyboard.height.value }],
    }), []);

    const QUICK_TEMPLATES = [
        t('chat.template1'),
        t('chat.template2'),
        t('chat.template3'),
        t('chat.template4'),
        t('chat.template5'),
    ];

    const handleSend = () => {
        const trimmed = text.trim();
        if (!trimmed || disabled) return;
        bounce();
        onSend(trimmed);
        setText('');
    };

    const handleTemplate = (template: string) => {
        setText(template);
        inputRef.current?.focus();
    };

    const handleAttach = () => {
        Alert.alert(
            t('chat.attachTitle'),
            t('chat.attachMessage'),
            [
                { text: t('chat.camera'), onPress: () => { } },
                { text: t('chat.gallery'), onPress: () => { } },
                { text: t('chat.cancel'), style: 'cancel' },
            ],
        );
    };

    return (
        <Animated.View style={[styles.container, composerAnim]}>
            {/* Quick templates */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.templatesRow}
                keyboardShouldPersistTaps="handled"
            >
                {QUICK_TEMPLATES.map((tmpl, i) => (
                    <TouchableOpacity
                        key={i}
                        style={styles.templateChip}
                        onPress={() => handleTemplate(tmpl)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.templateText} numberOfLines={1}>{tmpl}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Input row */}
            <View style={styles.inputRow}>
                <TouchableOpacity
                    style={styles.attachButton}
                    onPress={handleAttach}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={t('chat.attach')}
                >
                    <Text style={styles.attachIcon}>📎</Text>
                </TouchableOpacity>

                <TextInput
                    ref={inputRef}
                    style={styles.input}
                    placeholder={t('chat.inputPlaceholder')}
                    placeholderTextColor={FarmerColors.textLight}
                    value={text}
                    onChangeText={setText}
                    multiline
                    maxLength={500}
                    numberOfLines={2}
                    returnKeyType="default"
                    editable={!disabled}
                    accessibilityLabel={t('chat.inputPlaceholder')}
                />

                <AnimatedTouchable
                    style={[
                        styles.sendButton,
                        sendAnimStyle,
                        (!text.trim() || disabled) && styles.sendDisabled,
                    ]}
                    onPress={handleSend}
                    disabled={!text.trim() || disabled}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={t('chat.send')}
                >
                    <Text style={styles.sendIcon}>➤</Text>
                </AnimatedTouchable>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: FarmerColors.white,
        borderTopWidth: 1,
        borderTopColor: FarmerColors.divider,
        paddingBottom: 8,
    },
    templatesRow: {
        paddingHorizontal: 12,
        paddingTop: 8,
        paddingBottom: 4,
        gap: 6,
    },
    templateChip: {
        backgroundColor: FarmerColors.inputBackground,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: FarmerColors.divider,
        minHeight: 36,
        justifyContent: 'center',
    },
    templateText: {
        fontSize: 12,
        fontWeight: '500',
        color: FarmerColors.primaryGreen,
        maxWidth: 200,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 8,
        paddingTop: 4,
        gap: 6,
    },
    attachButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: FarmerColors.inputBackground,
        justifyContent: 'center',
        alignItems: 'center',
    },
    attachIcon: {
        fontSize: 20,
    },
    input: {
        flex: 1,
        backgroundColor: FarmerColors.inputBackground,
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 15,
        color: FarmerColors.textDark,
        maxHeight: 80,
        minHeight: 48,
    },
    sendButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: FarmerColors.primaryGreen,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendDisabled: {
        backgroundColor: FarmerColors.primaryGreen + '50',
    },
    sendIcon: {
        fontSize: 20,
        color: FarmerColors.white,
    },
});
