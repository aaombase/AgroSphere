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
import { SUPPORTED_LANGUAGES, changeAppLanguage } from '@/i18n';
import { loginUser } from '@/services/auth';
import { useAuth } from '@/context/AuthContext';

export default function LoginScreen() {
    const { t, i18n } = useTranslation();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [showLangPicker, setShowLangPicker] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === i18n.language) || SUPPORTED_LANGUAGES[0];

    const handleLanguageChange = async (langCode: string) => {
        await changeAppLanguage(langCode);
        setShowLangPicker(false);
    };

    const handleLogin = async () => {
        setError('');
        setIsLoading(true);
        const result = await loginUser(email, password);
        setIsLoading(false);

        if (result.success && result.token) {
            login(email, result.token, result.user);
            router.replace('/(tabs)');
        } else {
            setError(result.error === 'emptyFields' ? t('login.emptyFields') : (result.error || t('login.invalidCredentials')));
        }
    };

    const handleCreateAccount = () => {
        router.push('/create-account');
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
                {/* Language Selector */}
                <View style={styles.langContainer}>
                    <TouchableOpacity
                        style={styles.langSelector}
                        onPress={() => setShowLangPicker(!showLangPicker)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.langIcon}>🌐</Text>
                        <Text style={styles.langText}>{currentLang.nativeLabel}</Text>
                        <Text style={styles.langArrow}>{showLangPicker ? '▲' : '▼'}</Text>
                    </TouchableOpacity>
                    {showLangPicker && (
                        <View style={styles.langDropdown}>
                            {SUPPORTED_LANGUAGES.map((lang) => (
                                <TouchableOpacity
                                    key={lang.code}
                                    style={[
                                        styles.langOption,
                                        i18n.language === lang.code && styles.langOptionSelected,
                                    ]}
                                    onPress={() => handleLanguageChange(lang.code)}
                                >
                                    <Text
                                        style={[
                                            styles.langOptionText,
                                            i18n.language === lang.code && styles.langOptionTextSelected,
                                        ]}
                                    >
                                        {lang.nativeLabel}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>

                {/* Logo */}
                <View style={styles.logoContainer}>
                    <View style={styles.logoCircle}>
                        <Text style={styles.logoEmoji}>🌱</Text>
                    </View>
                    <Text style={styles.appName}>{t('common.appName')}</Text>
                </View>

                {/* Headline */}
                <Text style={styles.headline}>{t('login.welcomeBack')}</Text>
                <Text style={styles.subtext}>{t('login.subtitle')}</Text>

                {/* Error Message */}
                {error ? (
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>⚠️ {error}</Text>
                    </View>
                ) : null}

                {/* Input Fields */}
                <View style={styles.inputContainer}>
                    <View style={[styles.inputWrapper, error ? styles.inputError : null]}>
                        <Text style={styles.inputIcon}>📱</Text>
                        <TextInput
                            style={styles.input}
                            placeholder={t('login.phonePlaceholder')}
                            placeholderTextColor={FarmerColors.textLight}
                            value={email}
                            onChangeText={(v) => { setEmail(v); setError(''); }}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={[styles.inputWrapper, error ? styles.inputError : null]}>
                        <Text style={styles.inputIcon}>🔒</Text>
                        <TextInput
                            style={styles.input}
                            placeholder={t('login.passwordPlaceholder')}
                            placeholderTextColor={FarmerColors.textLight}
                            value={password}
                            onChangeText={(v) => { setPassword(v); setError(''); }}
                            secureTextEntry={!passwordVisible}
                        />
                        <TouchableOpacity
                            onPress={() => setPasswordVisible(!passwordVisible)}
                            style={styles.eyeButton}
                        >
                            <Text style={styles.eyeIcon}>{passwordVisible ? '👁️' : '👁️‍🗨️'}</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.forgotPassword}>
                        <Text style={styles.forgotPasswordText}>{t('login.forgotPassword')}</Text>
                    </TouchableOpacity>
                </View>

                {/* Login Button */}
                <TouchableOpacity
                    style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
                    onPress={handleLogin}
                    activeOpacity={0.85}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color={FarmerColors.white} />
                    ) : (
                        <Text style={styles.loginButtonText}>{t('login.loginButton')}</Text>
                    )}
                </TouchableOpacity>

                {/* Divider */}
                <View style={styles.dividerContainer}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>{t('common.or')}</Text>
                    <View style={styles.dividerLine} />
                </View>

                {/* Create Account */}
                <TouchableOpacity
                    style={styles.createAccountButton}
                    onPress={handleCreateAccount}
                    activeOpacity={0.7}
                >
                    <Text style={styles.createAccountText}>{t('login.createAccount')}</Text>
                </TouchableOpacity>

                {/* Footer */}
                <Text style={styles.footerText}>
                    {t('login.termsText')}{' '}
                    <Text style={styles.footerLink}>{t('login.termsOfService')}</Text> {t('login.and')}{' '}
                    <Text style={styles.footerLink}>{t('login.privacyPolicy')}</Text>
                </Text>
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
    langContainer: {
        alignItems: 'flex-end',
        zIndex: 10,
    },
    langSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: FarmerColors.white,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: FarmerColors.inputBorder,
        gap: 6,
    },
    langIcon: {
        fontSize: 16,
    },
    langText: {
        fontSize: 14,
        color: FarmerColors.textDark,
        fontWeight: '500',
    },
    langArrow: {
        fontSize: 10,
        color: FarmerColors.textMuted,
    },
    langDropdown: {
        position: 'absolute',
        top: 44,
        right: 0,
        backgroundColor: FarmerColors.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: FarmerColors.inputBorder,
        paddingVertical: 4,
        minWidth: 160,
        shadowColor: FarmerColors.cardShadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 12,
        elevation: 8,
        zIndex: 100,
    },
    langOption: {
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    langOptionSelected: {
        backgroundColor: FarmerColors.primaryGreen + '12',
    },
    langOptionText: {
        fontSize: 15,
        color: FarmerColors.textDark,
    },
    langOptionTextSelected: {
        color: FarmerColors.primaryGreen,
        fontWeight: '600',
    },
    logoContainer: {
        alignItems: 'center',
        marginTop: 30,
        marginBottom: 28,
    },
    logoCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: FarmerColors.primaryGreen + '15',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    logoEmoji: {
        fontSize: 40,
    },
    appName: {
        fontSize: 22,
        fontWeight: '700',
        color: FarmerColors.primaryGreen,
        letterSpacing: 0.5,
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
        marginBottom: 24,
        lineHeight: 22,
    },
    errorContainer: {
        backgroundColor: FarmerColors.error + '10',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: FarmerColors.error + '30',
    },
    errorText: {
        color: FarmerColors.error,
        fontSize: 14,
        textAlign: 'center',
        fontWeight: '500',
    },
    inputContainer: {
        gap: 14,
        marginBottom: 24,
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
    inputError: {
        borderColor: FarmerColors.error + '60',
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
    forgotPassword: {
        alignSelf: 'flex-end',
    },
    forgotPasswordText: {
        fontSize: 14,
        color: FarmerColors.primaryGreen,
        fontWeight: '500',
    },
    loginButton: {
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
    loginButtonDisabled: {
        opacity: 0.7,
    },
    loginButtonText: {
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
    createAccountButton: {
        borderWidth: 2,
        borderColor: FarmerColors.primaryGreen,
        borderRadius: 14,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    },
    createAccountText: {
        color: FarmerColors.primaryGreen,
        fontSize: 18,
        fontWeight: '600',
    },
    footerText: {
        fontSize: 12,
        color: FarmerColors.textLight,
        textAlign: 'center',
        marginTop: 28,
        lineHeight: 18,
    },
    footerLink: {
        color: FarmerColors.primaryGreen,
        fontWeight: '500',
    },
});
