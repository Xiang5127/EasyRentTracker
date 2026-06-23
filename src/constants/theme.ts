/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

const palette = {
  text: '#1A1C1E', // on-surface — headlines/body primary
  background: '#F9F9FC', // serene off-white canvas
  backgroundElement: '#EDEEF1', // surface-container — inputs, light cards
  backgroundSelected: '#E2E2E5', // surface-container-highest
  textSecondary: '#444748', // on-surface-variant — body/meta
  tint: '#121212', // structural black — primary buttons, contract zones
  accent: '#49CBEB', // vibrant accent — signals, selection, interactive only
  border: '#E1E1E6', // 1px outline
  danger: '#BA1A1A', // error
  success: '#30A46C', // ponytail: DESIGN has no success token; keep existing green for map/coords states
} as const;

// ponytail: DESIGN.md defines one light "High-Contrast Serene" theme; both schemes use it so the look stays consistent regardless of the device setting.
export const Colors = {
  light: palette,
  dark: palette,
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
