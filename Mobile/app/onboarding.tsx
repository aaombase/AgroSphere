import React, { useRef, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    ScrollView,
    NativeSyntheticEvent,
    NativeScrollEvent,
    StatusBar,
    Animated,
} from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FarmerColors } from '@/constants/theme';

const { width } = Dimensions.get('window');

interface OnboardingSlide {
    emoji: string;
    titleKey: string;
    descKey: string;
    gradientStart: string;
    accentEmojis: string[];
}

const SLIDES: OnboardingSlide[] = [
    {
        emoji: '🛰️',
        titleKey: 'onboarding.slide1Title',
        descKey: 'onboarding.slide1Desc',
        gradientStart: '#E8F5E9',
        accentEmojis: ['🌍', '📡', '🗺️'],
    },
    {
        emoji: '🤖',
        titleKey: 'onboarding.slide2Title',
        descKey: 'onboarding.slide2Desc',
        gradientStart: '#E3F2FD',
        accentEmojis: ['💡', '🌿', '📊'],
    },
    {
        emoji: '🌐',
        titleKey: 'onboarding.slide3Title',
        descKey: 'onboarding.slide3Desc',
        gradientStart: '#FFF3E0',
        accentEmojis: ['🗣️', '📝', '🌏'],
    },
    {
        emoji: '📱',
        titleKey: 'onboarding.slide4Title',
        descKey: 'onboarding.slide4Desc',
        gradientStart: '#F3E5F5',
        accentEmojis: ['✨', '👆', '🎯'],
    },
    {
        emoji: '🤝',
        titleKey: 'onboarding.slide5Title',
        descKey: 'onboarding.slide5Desc',
        gradientStart: '#E8F5E9',
        accentEmojis: ['👨‍🌾', '💬', '🏘️'],
    },
    {
        emoji: '⛅',
        titleKey: 'onboarding.slide6Title',
        descKey: 'onboarding.slide6Desc',
        gradientStart: '#E1F5FE',
        accentEmojis: ['🌧️', '☀️', '🌡️'],
    },
];

export default function OnboardingScreen() {
    const { t } = useTranslation();
    const scrollViewRef = useRef<ScrollView>(null);
    const scrollX = useRef(new Animated.Value(0)).current;
    const [activeIndex, setActiveIndex] = useState(0);

    const handleScroll = Animated.event(
        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
        {
            useNativeDriver: false,
            listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
                const index = Math.round(event.nativeEvent.contentOffset.x / width);
                if (index !== activeIndex) {
                    setActiveIndex(index);
                }
            },
        }
    );

    const handleNext = () => {
        if (activeIndex < SLIDES.length - 1) {
            scrollViewRef.current?.scrollTo({
                x: (activeIndex + 1) * width,
                animated: true,
            });
        } else {
            handleGetStarted();
        }
    };

    const handleSkip = () => {
        router.replace('/login');
    };

    const handleGetStarted = () => {
        router.replace('/login');
    };

    const isLastSlide = activeIndex === SLIDES.length - 1;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={FarmerColors.backgroundCream} />

            {/* Skip Button */}
            <TouchableOpacity
                style={styles.skipButton}
                onPress={handleSkip}
                activeOpacity={0.7}
            >
                <Text style={styles.skipText}>{t('common.skip')}</Text>
            </TouchableOpacity>

            {/* Slides */}
            <ScrollView
                ref={scrollViewRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                bounces={false}
            >
                {SLIDES.map((slide, index) => (
                    <View key={index} style={[styles.slide, { width }]}>
                        <View
                            style={[
                                styles.illustrationContainer,
                                { backgroundColor: slide.gradientStart },
                            ]}
                        >
                            <View style={styles.accentEmojisRow}>
                                {slide.accentEmojis.map((emoji, i) => (
                                    <Text key={i} style={[styles.accentEmoji, { opacity: 0.4 + i * 0.2 }]}>
                                        {emoji}
                                    </Text>
                                ))}
                            </View>
                            <Text style={styles.mainEmoji}>{slide.emoji}</Text>
                        </View>

                        <View style={styles.contentContainer}>
                            <Text style={styles.title}>{t(slide.titleKey)}</Text>
                            <Text style={styles.description}>{t(slide.descKey)}</Text>
                        </View>
                    </View>
                ))}
            </ScrollView>

            {/* Bottom Area */}
            <View style={styles.bottomContainer}>
                {/* Animated Dots */}
                <View style={styles.dotsContainer}>
                    {SLIDES.map((_, index) => {
                        const dotWidth = scrollX.interpolate({
                            inputRange: [
                                (index - 1) * width,
                                index * width,
                                (index + 1) * width,
                            ],
                            outputRange: [8, 28, 8],
                            extrapolate: 'clamp',
                        });
                        const dotOpacity = scrollX.interpolate({
                            inputRange: [
                                (index - 1) * width,
                                index * width,
                                (index + 1) * width,
                            ],
                            outputRange: [0.3, 1, 0.3],
                            extrapolate: 'clamp',
                        });
                        const dotColor = scrollX.interpolate({
                            inputRange: [
                                (index - 1) * width,
                                index * width,
                                (index + 1) * width,
                            ],
                            outputRange: [
                                FarmerColors.primaryGreen + '50',
                                FarmerColors.primaryGreen,
                                FarmerColors.primaryGreen + '50',
                            ],
                            extrapolate: 'clamp',
                        });
                        return (
                            <Animated.View
                                key={index}
                                style={[
                                    styles.dot,
                                    {
                                        width: dotWidth,
                                        opacity: dotOpacity,
                                        backgroundColor: dotColor,
                                    },
                                ]}
                            />
                        );
                    })}
                </View>

                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={isLastSlide ? handleGetStarted : handleNext}
                    activeOpacity={0.85}
                >
                    <Text style={styles.primaryButtonText}>
                        {isLastSlide ? t('common.getStarted') : t('common.next')}
                    </Text>
                    {!isLastSlide && <Text style={styles.arrowIcon}>→</Text>}
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: FarmerColors.backgroundCream,
    },
    skipButton: {
        position: 'absolute',
        top: 56,
        right: 24,
        zIndex: 10,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: FarmerColors.white,
        borderWidth: 1,
        borderColor: FarmerColors.inputBorder,
    },
    skipText: {
        fontSize: 15,
        color: FarmerColors.textMuted,
        fontWeight: '500',
    },
    slide: {
        flex: 1,
    },
    illustrationContainer: {
        flex: 0.48,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
        marginBottom: 8,
    },
    accentEmojisRow: {
        flexDirection: 'row',
        gap: 24,
        marginBottom: 16,
    },
    accentEmoji: {
        fontSize: 28,
    },
    mainEmoji: {
        fontSize: 100,
    },
    contentContainer: {
        flex: 0.32,
        paddingHorizontal: 32,
        justifyContent: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: FarmerColors.textDark,
        marginBottom: 16,
        lineHeight: 40,
    },
    description: {
        fontSize: 17,
        color: FarmerColors.textMuted,
        lineHeight: 26,
    },
    bottomContainer: {
        paddingHorizontal: 32,
        paddingBottom: 48,
        gap: 24,
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    dot: {
        height: 8,
        borderRadius: 4,
    },
    primaryButton: {
        backgroundColor: FarmerColors.primaryGreen,
        borderRadius: 16,
        height: 58,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: 8,
        shadowColor: FarmerColors.primaryGreenDark,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    primaryButtonText: {
        color: FarmerColors.white,
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    arrowIcon: {
        color: FarmerColors.white,
        fontSize: 20,
        fontWeight: '700',
    },
});
