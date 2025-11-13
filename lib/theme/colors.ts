/**
 * Theme Colors Configuration
 * Using OKLCH color space for modern, accessible, and perceptually uniform colors
 *
 * OKLCH Format: oklch(Lightness Chroma Hue)
 * - Lightness: 0-1 (0 = black, 1 = white)
 * - Chroma: 0-0.4 (saturation)
 * - Hue: 0-360 (color wheel degrees)
 *
 * @see https://oklch.com for color picker
 * @see https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum for WCAG guidelines
 */

export const themeColors = {
  light: {
    // Brand Colors - Maternal Care Palette
    primary: 'oklch(0.72 0.15 165)', // Soft Teal Green - Growth, nutrition, freshness
    'primary-foreground': 'oklch(0.98 0.01 165)', // Almost white with teal hint

    secondary: 'oklch(0.78 0.08 245)', // Serene Blue - Trust, safety, care
    'secondary-foreground': 'oklch(0.15 0.02 245)', // Deep blue-gray

    accent: 'oklch(0.83 0.10 35)', // Warm Peach - Warmth, maternal love
    'accent-foreground': 'oklch(0.20 0.03 35)', // Dark peach-brown

    // Neutrals
    background: 'oklch(0.99 0.005 90)', // Warm white - Clean, pure
    foreground: 'oklch(0.25 0.015 270)', // Dark gray - Readable text

    // UI Elements
    card: 'oklch(1 0 0)', // Pure white
    'card-foreground': 'oklch(0.25 0.015 270)',

    popover: 'oklch(1 0 0)',
    'popover-foreground': 'oklch(0.25 0.015 270)',

    muted: 'oklch(0.96 0.01 90)', // Light gray with warmth
    'muted-foreground': 'oklch(0.55 0.015 270)', // Medium gray

    border: 'oklch(0.90 0.01 270)', // Light border
    input: 'oklch(0.92 0.01 270)', // Input background
    ring: 'oklch(0.72 0.15 165)', // Focus ring matches primary

    // Semantic Colors
    success: 'oklch(0.65 0.17 150)', // Green
    'success-foreground': 'oklch(0.98 0.01 150)',

    warning: 'oklch(0.75 0.15 75)', // Amber
    'warning-foreground': 'oklch(0.20 0.03 75)',

    destructive: 'oklch(0.58 0.18 25)', // Softer red
    'destructive-foreground': 'oklch(0.98 0.01 25)',

    info: 'oklch(0.68 0.12 245)', // Info blue
    'info-foreground': 'oklch(0.98 0.01 245)',

    // Chart Colors (for data visualization)
    'chart-1': 'oklch(0.72 0.15 165)', // Teal
    'chart-2': 'oklch(0.68 0.12 245)', // Blue
    'chart-3': 'oklch(0.83 0.10 35)', // Peach
    'chart-4': 'oklch(0.75 0.15 75)', // Amber
    'chart-5': 'oklch(0.65 0.17 150)', // Green
  },

  dark: {
    // Brand Colors - Dark Mode Adjusted
    primary: 'oklch(0.65 0.13 165)', // Darker teal, less chroma
    'primary-foreground': 'oklch(0.98 0.01 165)',

    secondary: 'oklch(0.60 0.10 245)', // Darker blue
    'secondary-foreground': 'oklch(0.95 0.01 245)',

    accent: 'oklch(0.65 0.08 35)', // Darker peach
    'accent-foreground': 'oklch(0.95 0.01 35)',

    // Neutrals
    background: 'oklch(0.18 0.01 270)', // Dark background with slight blue
    foreground: 'oklch(0.95 0.01 90)', // Light text

    // UI Elements
    card: 'oklch(0.22 0.01 270)', // Slightly lighter than background
    'card-foreground': 'oklch(0.95 0.01 90)',

    popover: 'oklch(0.22 0.01 270)',
    'popover-foreground': 'oklch(0.95 0.01 90)',

    muted: 'oklch(0.30 0.01 270)', // Medium dark
    'muted-foreground': 'oklch(0.65 0.01 270)', // Medium light gray

    border: 'oklch(0.30 0.01 270)',
    input: 'oklch(0.25 0.01 270)',
    ring: 'oklch(0.65 0.13 165)',

    // Semantic Colors - Dark Mode
    success: 'oklch(0.60 0.15 150)',
    'success-foreground': 'oklch(0.95 0.01 150)',

    warning: 'oklch(0.70 0.13 75)',
    'warning-foreground': 'oklch(0.15 0.02 75)',

    destructive: 'oklch(0.55 0.16 25)',
    'destructive-foreground': 'oklch(0.95 0.01 25)',

    info: 'oklch(0.63 0.11 245)',
    'info-foreground': 'oklch(0.95 0.01 245)',

    // Chart Colors
    'chart-1': 'oklch(0.65 0.13 165)',
    'chart-2': 'oklch(0.63 0.11 245)',
    'chart-3': 'oklch(0.65 0.08 35)',
    'chart-4': 'oklch(0.70 0.13 75)',
    'chart-5': 'oklch(0.60 0.15 150)',
  },
} as const;

/**
 * Color scales for more granular control
 * Generated using perceptually uniform lightness steps
 */
export const colorScales = {
  teal: {
    50: 'oklch(0.97 0.02 165)',
    100: 'oklch(0.93 0.04 165)',
    200: 'oklch(0.87 0.07 165)',
    300: 'oklch(0.80 0.11 165)',
    400: 'oklch(0.72 0.15 165)', // Primary
    500: 'oklch(0.65 0.13 165)',
    600: 'oklch(0.58 0.11 165)',
    700: 'oklch(0.50 0.09 165)',
    800: 'oklch(0.40 0.07 165)',
    900: 'oklch(0.30 0.05 165)',
    950: 'oklch(0.20 0.03 165)',
  },
  blue: {
    50: 'oklch(0.97 0.01 245)',
    100: 'oklch(0.93 0.03 245)',
    200: 'oklch(0.87 0.05 245)',
    300: 'oklch(0.80 0.08 245)',
    400: 'oklch(0.72 0.10 245)',
    500: 'oklch(0.65 0.11 245)',
    600: 'oklch(0.58 0.10 245)',
    700: 'oklch(0.50 0.08 245)',
    800: 'oklch(0.40 0.06 245)',
    900: 'oklch(0.30 0.04 245)',
    950: 'oklch(0.20 0.02 245)',
  },
  peach: {
    50: 'oklch(0.97 0.01 35)',
    100: 'oklch(0.93 0.03 35)',
    200: 'oklch(0.87 0.05 35)',
    300: 'oklch(0.83 0.10 35)', // Accent
    400: 'oklch(0.75 0.12 35)',
    500: 'oklch(0.68 0.13 35)',
    600: 'oklch(0.60 0.12 35)',
    700: 'oklch(0.50 0.10 35)',
    800: 'oklch(0.40 0.08 35)',
    900: 'oklch(0.30 0.06 35)',
    950: 'oklch(0.20 0.04 35)',
  },
  gray: {
    50: 'oklch(0.98 0.005 270)',
    100: 'oklch(0.96 0.01 270)',
    200: 'oklch(0.92 0.01 270)',
    300: 'oklch(0.87 0.01 270)',
    400: 'oklch(0.75 0.01 270)',
    500: 'oklch(0.65 0.01 270)',
    600: 'oklch(0.55 0.015 270)',
    700: 'oklch(0.45 0.015 270)',
    800: 'oklch(0.35 0.015 270)',
    900: 'oklch(0.25 0.015 270)',
    950: 'oklch(0.15 0.01 270)',
  },
} as const;

/**
 * Radius values for consistent rounded corners
 */
export const radius = {
  sm: 'calc(1rem - 4px)',
  md: 'calc(1rem - 2px)',
  lg: '1rem',
  xl: 'calc(1rem + 4px)',
  '2xl': 'calc(1rem + 8px)',
  full: '9999px',
} as const;

/**
 * Type exports for TypeScript
 */
export type ThemeColors = typeof themeColors;
export type ColorScales = typeof colorScales;
export type Radius = typeof radius;
