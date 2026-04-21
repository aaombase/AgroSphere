/**
 * Farmer App Theme - Soft green and earth-tone palette
 */

import { Platform } from 'react-native';

// Farmer App Color Palette
export const FarmerColors = {
  primaryGreen: '#2E7D32',
  primaryGreenLight: '#4CAF50',
  primaryGreenDark: '#1B5E20',
  secondaryBrown: '#795548',
  secondaryBrownLight: '#A1887F',
  accentSkyBlue: '#4FC3F7',
  accentSkyBlueDark: '#0288D1',
  backgroundCream: '#FFF8F0',
  backgroundLight: '#FEFCF9',
  inputBackground: '#F5F0EB',
  inputBorder: '#E0D6CC',
  textDark: '#2C1810',
  textMuted: '#6D5D4B',
  textLight: '#9E8E7E',
  white: '#FFFFFF',
  black: '#1A1A1A',
  error: '#D32F2F',
  success: '#388E3C',
  warning: '#F9A825',
  divider: '#E8E0D8',
  cardShadow: 'rgba(44, 24, 16, 0.08)',
};

export const Colors = {
  light: {
    text: FarmerColors.textDark,
    background: FarmerColors.backgroundCream,
    tint: FarmerColors.primaryGreen,
    icon: FarmerColors.textMuted,
    tabIconDefault: FarmerColors.textLight,
    tabIconSelected: FarmerColors.primaryGreen,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: FarmerColors.primaryGreenLight,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: FarmerColors.primaryGreenLight,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
