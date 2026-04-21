/**
 * StorageService — Type-safe AsyncStorage wrapper.
 * Centralizes all local persistence with JSON serialization.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export async function getItem<T>(key: string): Promise<T | null> {
    try {
        const raw = await AsyncStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : null;
    } catch (e) {
        console.error(`[Storage] Failed to get "${key}":`, e);
        return null;
    }
}

export async function setItem<T>(key: string, value: T): Promise<void> {
    try {
        await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.error(`[Storage] Failed to set "${key}":`, e);
    }
}

export async function removeItem(key: string): Promise<void> {
    try {
        await AsyncStorage.removeItem(key);
    } catch (e) {
        console.error(`[Storage] Failed to remove "${key}":`, e);
    }
}

export async function getItemOrDefault<T>(key: string, defaultValue: T): Promise<T> {
    const result = await getItem<T>(key);
    return result ?? defaultValue;
}

// Storage keys — centralized to prevent collisions
export const STORAGE_KEYS = {
    expenses: 'app_expenses',
    farmTasks: 'app_farm_tasks',
    farmLocations: 'app_farm_locations',
    farmPins: 'app_farm_pins',
    capturedImages: 'app_captured_images',
} as const;
