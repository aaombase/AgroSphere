/**
 * NotificationService — Local notification abstraction.
 * 
 * NOTE: expo-notifications removed as requested.
 * Currently only saving reminders to local storage.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const REMINDERS_KEY = 'notification_reminders';

export interface Reminder {
    id: string;
    title: string;
    body: string;
    triggerDate: string;
    category: 'watering' | 'pesticide' | 'fertilizer' | 'harvest' | 'general';
}

export async function requestNotificationPermissions(): Promise<boolean> {
    console.log('[Notifications] Push notifications disabled.');
    return false;
}

export async function scheduleLocalReminder(reminder: Omit<Reminder, 'id'>): Promise<Reminder> {
    const saved: Reminder = {
        ...reminder,
        id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    };

    const existing = await getReminders();
    existing.push(saved);
    await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(existing));

    return saved;
}

export async function cancelReminder(id: string): Promise<void> {
    const reminders = await getReminders();
    const filtered = reminders.filter((r) => r.id !== id);
    await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(filtered));
}

export async function getReminders(): Promise<Reminder[]> {
    const raw = await AsyncStorage.getItem(REMINDERS_KEY);
    return raw ? JSON.parse(raw) : [];
}

export async function cancelAllReminders(): Promise<void> {
    await AsyncStorage.removeItem(REMINDERS_KEY);
}

// Dummy listeners
export async function addNotificationReceivedListener(callback: (notification: any) => void) {
    return { remove: () => { } };
}

export async function addNotificationResponseListener(callback: (response: any) => void) {
    return { remove: () => { } };
}
