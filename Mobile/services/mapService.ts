/**
 * MapService — Farm location management with expo-location.
 */
import * as Location from 'expo-location';
import { getItem, setItem, STORAGE_KEYS } from './storageService';

export interface Coordinate {
    latitude: number;
    longitude: number;
}

export interface FarmPin {
    id: string;
    coordinate: Coordinate;
    label: string;
    type: 'boundary' | 'well' | 'storage' | 'crop' | 'general';
    createdAt: string;
}

export interface FarmLocation {
    id: string;
    name: string;
    coordinate: Coordinate;
    pins: FarmPin[];
    createdAt: string;
}

export const PIN_TYPE_INFO: Record<FarmPin['type'], { emoji: string; label: string }> = {
    boundary: { emoji: '📍', label: 'Boundary' },
    well: { emoji: '💧', label: 'Well' },
    storage: { emoji: '🏠', label: 'Storage' },
    crop: { emoji: '🌾', label: 'Crop Area' },
    general: { emoji: '📌', label: 'General' },
};

// ── GPS Location ─────────────────────────────────────────────────
export async function requestLocationPermission(): Promise<boolean> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
}

export async function getCurrentLocation(): Promise<Coordinate | null> {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) return null;

    try {
        const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
        });
        return {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
        };
    } catch (e) {
        console.error('[Map] Failed to get location:', e);
        return null;
    }
}

// ── Farm Locations ──────────────────────────────────────────────
async function loadLocations(): Promise<FarmLocation[]> {
    return (await getItem<FarmLocation[]>(STORAGE_KEYS.farmLocations)) ?? [];
}

async function saveLocations(locations: FarmLocation[]): Promise<void> {
    await setItem(STORAGE_KEYS.farmLocations, locations);
}

export async function saveFarmLocation(name: string, coordinate: Coordinate): Promise<FarmLocation> {
    const location: FarmLocation = {
        id: `loc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        name,
        coordinate,
        pins: [],
        createdAt: new Date().toISOString(),
    };
    const existing = await loadLocations();
    existing.push(location);
    await saveLocations(existing);
    return location;
}

export async function getFarmLocations(): Promise<FarmLocation[]> {
    return loadLocations();
}

export async function deleteFarmLocation(id: string): Promise<void> {
    const locations = await loadLocations();
    await saveLocations(locations.filter((l) => l.id !== id));
}

// ── Pins ─────────────────────────────────────────────────────────
export async function addPin(locationId: string, pin: Omit<FarmPin, 'id' | 'createdAt'>): Promise<FarmPin> {
    const locations = await loadLocations();
    const loc = locations.find((l) => l.id === locationId);
    if (!loc) throw new Error('Location not found');

    const newPin: FarmPin = {
        ...pin,
        id: `pin_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
    };

    loc.pins.push(newPin);
    await saveLocations(locations);
    return newPin;
}

export async function removePin(locationId: string, pinId: string): Promise<void> {
    const locations = await loadLocations();
    const loc = locations.find((l) => l.id === locationId);
    if (!loc) return;
    loc.pins = loc.pins.filter((p) => p.id !== pinId);
    await saveLocations(locations);
}

// ── Format Coordinates ──────────────────────────────────────────
export function formatCoordinate(coord: Coordinate): string {
    return `${coord.latitude.toFixed(6)}°N, ${coord.longitude.toFixed(6)}°E`;
}
