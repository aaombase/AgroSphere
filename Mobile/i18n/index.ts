import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';

import en from './locales/en.json';
import hi from './locales/hi.json';
import mr from './locales/mr.json';

const LANGUAGE_KEY = '@farmsmart_language';

// Supported languages
export const SUPPORTED_LANGUAGES = [
    { code: 'en', label: 'English', nativeLabel: 'English' },
    { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
    { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
];

/**
 * Get the stored language from AsyncStorage,
 * or detect from device locale, falling back to English.
 */
async function getInitialLanguage(): Promise<string> {
    try {
        const stored = await AsyncStorage.getItem(LANGUAGE_KEY);
        if (stored && SUPPORTED_LANGUAGES.some((l) => l.code === stored)) {
            return stored;
        }
    } catch {
        // AsyncStorage not available, fall through
    }

    // Detect device language
    const locales = Localization.getLocales();
    if (locales && locales.length > 0) {
        const deviceLang = locales[0].languageCode;
        if (deviceLang && SUPPORTED_LANGUAGES.some((l) => l.code === deviceLang)) {
            return deviceLang;
        }
    }

    return 'en';
}

/**
 * Save the selected language to AsyncStorage.
 * This can later be extended to sync with a backend.
 */
export async function persistLanguage(langCode: string): Promise<void> {
    try {
        await AsyncStorage.setItem(LANGUAGE_KEY, langCode);
    } catch {
        // Silently fail — language will default on next launch
    }
}

/**
 * Change the app language and persist the choice.
 */
export async function changeAppLanguage(langCode: string): Promise<void> {
    await i18n.changeLanguage(langCode);
    await persistLanguage(langCode);
}

// Initialize i18next
const initI18n = async () => {
    const lng = await getInitialLanguage();

    await i18n.use(initReactI18next).init({
        resources: {
            en: { translation: en },
            hi: { translation: hi },
            mr: { translation: mr },
        },
        lng,
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false,
        },
        react: {
            useSuspense: false,
        },
    });
};

// Start initialization immediately
initI18n();

export default i18n;
