/**
 * CameraCapture — Image capture/gallery picker with preview modal.
 * Smooth bottom sheet with swipe-to-dismiss functionality.
 */
import React, { useState, useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, Modal, Image,
    Animated, Dimensions, PanResponder
} from 'react-native';
import { FarmerColors } from '@/constants/theme';
import { takePicture, pickFromGallery, CapturedImage } from '@/services/cameraService';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const DISMISS_THRESHOLD = 100;

interface Props {
    onImageCaptured: (image: CapturedImage) => void;
    visible: boolean;
    onClose: () => void;
}

export default function CameraCapture({ onImageCaptured, visible, onClose }: Props) {
    const [preview, setPreview] = useState<CapturedImage | null>(null);
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    // --- Interactive Drag/Swipe Logic ---
    const panResponder = useRef(
        PanResponder.create({
            // Claim gesture on touch start
            onStartShouldSetPanResponder: () => true,
            // Claim gesture on movement (vertical drag)
            onMoveShouldSetPanResponder: (_, gestureState) => gestureState.dy > 5,

            onPanResponderGrant: () => {
                // Stop animations and track from current position
                slideAnim.extractOffset();
            },
            onPanResponderMove: (_, gestureState) => {
                // Prevent dragging above the initial resting position (0)
                if (gestureState.dy > 0) {
                    slideAnim.setValue(gestureState.dy);
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                // Flatten the offset so we can calculate total translation
                slideAnim.flattenOffset();

                const { dy, vy } = gestureState;
                // If dragged down past threshold or with fast downward velocity
                if (dy > DISMISS_THRESHOLD || vy > 1) {
                    handleClose();
                } else {
                    // Spring back to open
                    Animated.spring(slideAnim, {
                        toValue: 0,
                        damping: 20,
                        stiffness: 200,
                        useNativeDriver: true,
                    }).start();
                }
            },
        })
    ).current;

    useEffect(() => {
        if (visible) {
            slideAnim.flattenOffset();
            slideAnim.setValue(SCREEN_HEIGHT);
            fadeAnim.setValue(0);
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.spring(slideAnim, {
                    toValue: 0,
                    damping: 20,
                    stiffness: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    const handleCamera = async () => {
        const image = await takePicture();
        if (image) setPreview(image);
    };

    const handleGallery = async () => {
        const image = await pickFromGallery();
        if (image) setPreview(image);
    };

    const handleSubmit = () => {
        if (preview) {
            onImageCaptured(preview);
            setPreview(null);
            onClose();
        }
    };

    const handleRetake = () => setPreview(null);

    const handleClose = () => {
        setPreview(null);
        // Animate out before calling parent onClose
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: SCREEN_HEIGHT,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            }),
        ]).start(() => {
            onClose();
        });
    };

    if (!visible) return null;

    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={handleClose}>
            {/* Dark overlay — fades in */}
            <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
                <TouchableOpacity style={styles.overlayTouch} activeOpacity={1} onPress={handleClose} />
            </Animated.View>

            {/* Tray — slides up and is draggable */}
            <Animated.View
                style={[styles.content, { transform: [{ translateY: slideAnim }] }]}
                {...panResponder.panHandlers}
            >
                {/* Drag Handle Area */}
                <View style={styles.dragArea}>
                    <View style={styles.handle} />
                </View>

                <View style={styles.header}>
                    <Text style={styles.title}>📸 Capture Crop Image</Text>
                    <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
                        <Text style={styles.closeBtnText}>✕</Text>
                    </TouchableOpacity>
                </View>

                {preview ? (
                    <View style={styles.previewContainer}>
                        <Image source={{ uri: preview.uri }} style={styles.previewImage} resizeMode="cover" />
                        <Text style={styles.previewHint}>
                            Review image before submitting for analysis
                        </Text>
                        <View style={styles.previewActions}>
                            <TouchableOpacity style={styles.retakeBtn} onPress={handleRetake}>
                                <Text style={styles.retakeBtnText}>🔄 Retake</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
                                <Text style={styles.submitBtnText}>✓ Submit</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <View style={styles.captureContainer}>
                        <Text style={styles.captureHint}>
                            Take a photo of your crop for disease detection
                        </Text>
                        <View style={styles.captureOptions}>
                            <TouchableOpacity style={styles.captureBtn} onPress={handleCamera} activeOpacity={0.7}>
                                <Text style={styles.captureBtnEmoji}>📷</Text>
                                <Text style={styles.captureBtnText}>Camera</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.captureBtn} onPress={handleGallery} activeOpacity={0.7}>
                                <Text style={styles.captureBtnEmoji}>🖼️</Text>
                                <Text style={styles.captureBtnText}>Gallery</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.aiHint}>
                            <Text style={styles.aiHintEmoji}>🧠</Text>
                            <Text style={styles.aiHintText}>
                                AI disease detection coming soon! For now, capture and save crop images.
                            </Text>
                        </View>
                    </View>
                )}
            </Animated.View>
        </Modal >
    );
}

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    overlayTouch: {
        flex: 1,
    },
    content: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: FarmerColors.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 20,
        paddingBottom: 40,
        maxHeight: '85%',
    },
    dragArea: {
        width: '100%',
        alignItems: 'center',
        paddingVertical: 10,
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#E2E6EB',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: FarmerColors.textDark,
    },
    closeBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: FarmerColors.inputBackground,
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeBtnText: {
        fontSize: 16,
        color: FarmerColors.textMuted,
    },
    captureContainer: {
        alignItems: 'center',
        gap: 20,
    },
    captureHint: {
        fontSize: 15,
        color: FarmerColors.textMuted,
        textAlign: 'center',
        lineHeight: 22,
    },
    captureOptions: {
        flexDirection: 'row',
        gap: 16,
    },
    captureBtn: {
        width: 130,
        height: 130,
        borderRadius: 20,
        backgroundColor: FarmerColors.inputBackground,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        borderWidth: 2,
        borderColor: FarmerColors.inputBorder,
    },
    captureBtnEmoji: {
        fontSize: 40,
    },
    captureBtnText: {
        fontSize: 15,
        fontWeight: '600',
        color: FarmerColors.textDark,
    },
    aiHint: {
        flexDirection: 'row',
        gap: 10,
        backgroundColor: FarmerColors.primaryGreen + '10',
        padding: 14,
        borderRadius: 14,
        alignItems: 'center',
    },
    aiHintEmoji: {
        fontSize: 24,
    },
    aiHintText: {
        flex: 1,
        fontSize: 13,
        color: FarmerColors.textMuted,
        lineHeight: 18,
    },
    previewContainer: {
        alignItems: 'center',
        gap: 16,
    },
    previewImage: {
        width: '100%',
        height: 300,
        borderRadius: 16,
    },
    previewHint: {
        fontSize: 13,
        color: FarmerColors.textMuted,
        textAlign: 'center',
    },
    previewActions: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
    },
    retakeBtn: {
        flex: 1,
        height: 50,
        borderRadius: 14,
        borderWidth: 2,
        borderColor: FarmerColors.primaryGreen,
        justifyContent: 'center',
        alignItems: 'center',
    },
    retakeBtnText: {
        fontSize: 16,
        fontWeight: '600',
        color: FarmerColors.primaryGreen,
    },
    submitBtn: {
        flex: 1,
        height: 50,
        borderRadius: 14,
        backgroundColor: FarmerColors.primaryGreen,
        justifyContent: 'center',
        alignItems: 'center',
    },
    submitBtnText: {
        fontSize: 16,
        fontWeight: '600',
        color: FarmerColors.white,
    },
});
