/**
 * CameraService — Image capture and gallery abstraction.
 * Structured for future AI disease detection integration.
 */
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export interface CapturedImage {
    uri: string;
    width: number;
    height: number;
    base64?: string;
    timestamp: string;
}

// ── Permission Handling ──────────────────────────────────────────
export async function requestCameraPermission(): Promise<boolean> {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    return status === 'granted';
}

export async function requestGalleryPermission(): Promise<boolean> {
    if (Platform.OS === 'web') return true;
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === 'granted';
}

// ── Capture from Camera ──────────────────────────────────────────
export async function takePicture(): Promise<CapturedImage | null> {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
        console.warn('[Camera] Permission denied');
        return null;
    }

    const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) return null;

    const asset = result.assets[0];
    return {
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        timestamp: new Date().toISOString(),
    };
}

// ── Pick from Gallery ────────────────────────────────────────────
export async function pickFromGallery(): Promise<CapturedImage | null> {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) {
        console.warn('[Camera] Gallery permission denied');
        return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) return null;

    const asset = result.assets[0];
    return {
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        timestamp: new Date().toISOString(),
    };
}

// ── Future: AI Disease Detection ─────────────────────────────────
// Uncomment when backend is ready:
// export async function analyzeImage(image: CapturedImage): Promise<DiseaseResult> {
//   const formData = new FormData();
//   formData.append('image', {
//     uri: image.uri,
//     type: 'image/jpeg',
//     name: 'crop_image.jpg',
//   } as any);
//   const response = await fetch('YOUR_API_ENDPOINT/analyze', {
//     method: 'POST',
//     body: formData,
//   });
//   return response.json();
// }
