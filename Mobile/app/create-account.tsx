import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FarmerColors } from '@/constants/theme';
import { registerUser } from '@/services/auth';
import { useAuth } from '@/context/AuthContext';

export default function CreateAccountScreen() {
    const { t } = useTranslation();
    const { login } = useAuth();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSignUp = async () => {
        setError('');
        if (!fullName.trim() || !email.trim() || !password.trim()) {
            setError('Please fill in all fields');
            return;
        }
        setIsLoading(true);
        const result = await registerUser(fullName, email, password);
        setIsLoading(false);
        if (result.success && result.token) {
            login(email, result.token, result.user);
            router.replace('/(tabs)');
        } else {
            setError(result.error || 'Registration failed. Please try again.');
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <StatusBar barStyle="dark-content" backgroundColor={FarmerColors.backgroundCream} />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Back Button */}
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Text style={styles.backArrow}>←</Text>
                </TouchableOpacity>

                {/* Logo */}
                <View style={styles.logoContainer}>
                    <View style={styles.logoCircle}>
                        <Text style={styles.logoEmoji}>🌾</Text>
                    </View>
                </View>

                {/* Headline */}
                <Text style={styles.headline}>{t('createAccount.headline')}</Text>
                <Text style={styles.subtext}>{t('createAccount.subtitle')}</Text>

                {/* Input Fields */}
                <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                        <Text style={styles.inputIcon}>👤</Text>
                        <TextInput
                            style={styles.input}
                            placeholder={t('createAccount.fullNamePlaceholder')}
                            placeholderTextColor={FarmerColors.textLight}
                            value={fullName}
                            onChangeText={setFullName}
                            autoCapitalize="words"
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Text style={styles.inputIcon}>📱</Text>
                        <TextInput
                            style={styles.input}
                            placeholder={t('createAccount.phonePlaceholder')}
                            placeholderTextColor={FarmerColors.textLight}
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Text style={styles.inputIcon}>🔒</Text>
                        <TextInput
                            style={styles.input}
                            placeholder={t('createAccount.passwordPlaceholder')}
                            placeholderTextColor={FarmerColors.textLight}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!passwordVisible}
                        />
                        <TouchableOpacity
                            onPress={() => setPasswordVisible(!passwordVisible)}
                            style={styles.eyeButton}
                        >
                            <Text style={styles.eyeIcon}>{passwordVisible ? '👁️' : '👁️‍🗨️'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Terms */}
                <View style={styles.termsContainer}>
                    <View style={styles.checkbox}>
                        <Text style={styles.checkmark}>✓</Text>
                    </View>
                    <Text style={styles.termsText}>
                        {t('createAccount.agreeTerms')}{' '}
                        <Text style={styles.termsLink}>{t('createAccount.termsOfService')}</Text>{' '}
                        {t('createAccount.and')}{' '}
                        <Text style={styles.termsLink}>{t('createAccount.privacyPolicy')}</Text>
                    </Text>
                </View>

                {/* Sign Up Button */}
                <TouchableOpacity
                    style={[styles.signUpButton, isLoading && styles.signUpButtonDisabled]}
                    onPress={handleSignUp}
                    activeOpacity={0.85}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color={FarmerColors.white} />
                    ) : (
                        <Text style={styles.signUpButtonText}>{t('createAccount.signUpButton')}</Text>
                    )}
                </TouchableOpacity>

                {/* Divider */}
                <View style={styles.dividerContainer}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>{t('common.or')}</Text>
                    <View style={styles.dividerLine} />
                </View>

                {/* Login Link */}
                <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
                    <Text style={styles.loginLinkText}>
                        {t('createAccount.alreadyHaveAccount')}{' '}
                        <Text style={styles.loginLinkBold}>{t('createAccount.loginLink')}</Text>
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: FarmerColors.backgroundCream,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 28,
        paddingTop: 60,
        paddingBottom: 40,
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: FarmerColors.white,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: FarmerColors.inputBorder,
        marginBottom: 16,
    },
    backArrow: {
        fontSize: 22,
        color: FarmerColors.textDark,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 24,
    },
    logoCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: FarmerColors.primaryGreen + '15',
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoEmoji: {
        fontSize: 36,
    },
    headline: {
        fontSize: 28,
        fontWeight: '700',
        color: FarmerColors.textDark,
        textAlign: 'center',
        marginBottom: 8,
    },
    subtext: {
        fontSize: 16,
        color: FarmerColors.textMuted,
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 22,
    },
    inputContainer: {
        gap: 14,
        marginBottom: 20,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: FarmerColors.inputBackground,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: FarmerColors.inputBorder,
        paddingHorizontal: 16,
        height: 56,
    },
    inputIcon: {
        fontSize: 18,
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: FarmerColors.textDark,
    },
    eyeButton: {
        padding: 4,
    },
    eyeIcon: {
        fontSize: 18,
    },
    termsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
        gap: 10,
    },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 6,
        backgroundColor: FarmerColors.primaryGreen,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkmark: {
        color: FarmerColors.white,
        fontSize: 14,
        fontWeight: '700',
    },
    termsText: {
        flex: 1,
        fontSize: 13,
        color: FarmerColors.textMuted,
        lineHeight: 18,
    },
    termsLink: {
        color: FarmerColors.primaryGreen,
        fontWeight: '500',
    },
    signUpButton: {
        backgroundColor: FarmerColors.primaryGreen,
        borderRadius: 14,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: FarmerColors.primaryGreenDark,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    signUpButtonDisabled: {
        opacity: 0.7,
    },
    signUpButtonText: {
        color: FarmerColors.white,
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 24,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: FarmerColors.divider,
    },
    dividerText: {
        marginHorizontal: 16,
        fontSize: 14,
        color: FarmerColors.textLight,
    },
    loginLinkText: {
        fontSize: 16,
        color: FarmerColors.textMuted,
        textAlign: 'center',
    },
    loginLinkBold: {
        color: FarmerColors.primaryGreen,
        fontWeight: '700',
    },
});
