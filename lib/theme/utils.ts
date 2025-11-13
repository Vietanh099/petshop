/**
 * Theme Utility Functions
 * Helper functions for working with OKLCH colors and theme values
 */

/**
 * Parse OKLCH color string into components
 * @param oklchString - OKLCH color string like "oklch(0.72 0.15 165)"
 * @returns Object with l, c, h components
 */
export function parseOKLCH(oklchString: string): { l: number; c: number; h: number } | null {
  const match = oklchString.match(/oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)\)/);
  if (!match) return null;

  return {
    l: parseFloat(match[1]),
    c: parseFloat(match[2]),
    h: parseFloat(match[3]),
  };
}

/**
 * Create OKLCH color string from components
 * @param l - Lightness (0-1)
 * @param c - Chroma (0-0.4)
 * @param h - Hue (0-360)
 * @returns OKLCH color string
 */
export function createOKLCH(l: number, c: number, h: number): string {
  return `oklch(${l} ${c} ${h})`;
}

/**
 * Adjust lightness of an OKLCH color
 * @param oklchString - Original OKLCH color
 * @param delta - Amount to adjust (-1 to 1, positive = lighter, negative = darker)
 * @returns New OKLCH color string
 */
export function adjustLightness(oklchString: string, delta: number): string {
  const parsed = parseOKLCH(oklchString);
  if (!parsed) return oklchString;

  const newL = Math.max(0, Math.min(1, parsed.l + delta));
  return createOKLCH(newL, parsed.c, parsed.h);
}

/**
 * Adjust chroma (saturation) of an OKLCH color
 * @param oklchString - Original OKLCH color
 * @param delta - Amount to adjust (can be negative)
 * @returns New OKLCH color string
 */
export function adjustChroma(oklchString: string, delta: number): string {
  const parsed = parseOKLCH(oklchString);
  if (!parsed) return oklchString;

  const newC = Math.max(0, Math.min(0.4, parsed.c + delta));
  return createOKLCH(parsed.l, newC, parsed.h);
}

/**
 * Rotate hue of an OKLCH color
 * @param oklchString - Original OKLCH color
 * @param degrees - Degrees to rotate (-360 to 360)
 * @returns New OKLCH color string
 */
export function rotateHue(oklchString: string, degrees: number): string {
  const parsed = parseOKLCH(oklchString);
  if (!parsed) return oklchString;

  let newH = parsed.h + degrees;
  // Normalize to 0-360
  while (newH < 0) newH += 360;
  while (newH >= 360) newH -= 360;

  return createOKLCH(parsed.l, parsed.c, newH);
}

/**
 * Calculate contrast ratio between two OKLCH colors
 * Simplified calculation using lightness values
 * @param color1 - First OKLCH color
 * @param color2 - Second OKLCH color
 * @returns Approximate contrast ratio
 */
export function calculateContrast(color1: string, color2: string): number {
  const parsed1 = parseOKLCH(color1);
  const parsed2 = parseOKLCH(color2);

  if (!parsed1 || !parsed2) return 1;

  // Simple approximation: use lightness difference
  // Real WCAG calculation is more complex
  const l1 = parsed1.l;
  const l2 = parsed2.l;

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  // Approximate contrast ratio
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check if contrast ratio meets WCAG AA standards
 * @param color1 - First color
 * @param color2 - Second color
 * @param level - 'AA' or 'AAA'
 * @param largeText - Whether text is large (18pt+ or 14pt+ bold)
 * @returns Whether contrast is sufficient
 */
export function meetsWCAG(
  color1: string,
  color2: string,
  level: 'AA' | 'AAA' = 'AA',
  largeText: boolean = false
): boolean {
  const contrast = calculateContrast(color1, color2);

  if (level === 'AAA') {
    return largeText ? contrast >= 4.5 : contrast >= 7;
  }

  return largeText ? contrast >= 3 : contrast >= 4.5;
}

/**
 * Get optimal foreground color (black or white) for a background
 * @param backgroundColor - Background OKLCH color
 * @returns Either black or white OKLCH color
 */
export function getContrastColor(backgroundColor: string): string {
  const parsed = parseOKLCH(backgroundColor);
  if (!parsed) return 'oklch(0.25 0.015 270)'; // Default dark

  // If lightness > 0.6, use dark text, otherwise use light text
  return parsed.l > 0.6
    ? 'oklch(0.25 0.015 270)' // Dark
    : 'oklch(0.95 0.01 90)'; // Light
}

/**
 * Generate a color scale from a base color
 * @param baseColor - Base OKLCH color
 * @param steps - Number of steps (default 11: 50, 100, 200...950)
 * @returns Array of OKLCH colors from light to dark
 */
export function generateColorScale(
  baseColor: string,
  steps: number = 11
): string[] {
  const parsed = parseOKLCH(baseColor);
  if (!parsed) return [];

  const scale: string[] = [];
  const baseLightness = parsed.l;

  for (let i = 0; i < steps; i++) {
    // Create perceptually uniform lightness steps
    // Lightest (50) to darkest (950)
    const t = i / (steps - 1); // 0 to 1
    const l = 0.97 - t * 0.77; // 0.97 to 0.20

    // Adjust chroma based on lightness (more chroma in middle tones)
    const chromaMultiplier = 1 - Math.abs(l - 0.6) / 0.6;
    const c = parsed.c * chromaMultiplier;

    scale.push(createOKLCH(l, c, parsed.h));
  }

  return scale;
}

/**
 * Create hover state color (slightly lighter/darker depending on theme)
 * @param color - Base OKLCH color
 * @param mode - 'light' or 'dark' theme
 * @returns Hover state OKLCH color
 */
export function createHoverColor(color: string, mode: 'light' | 'dark' = 'light'): string {
  const delta = mode === 'light' ? -0.05 : 0.05; // Darker in light mode, lighter in dark mode
  return adjustLightness(color, delta);
}

/**
 * Create active/pressed state color
 * @param color - Base OKLCH color
 * @param mode - 'light' or 'dark' theme
 * @returns Active state OKLCH color
 */
export function createActiveColor(color: string, mode: 'light' | 'dark' = 'light'): string {
  const delta = mode === 'light' ? -0.08 : 0.08; // Even darker/lighter than hover
  return adjustLightness(color, delta);
}

/**
 * Create a gradient string from two colors
 * @param from - Starting OKLCH color
 * @param to - Ending OKLCH color
 * @param direction - CSS gradient direction
 * @returns CSS gradient string
 */
export function createGradient(
  from: string,
  to: string,
  direction: string = 'to right'
): string {
  return `linear-gradient(${direction}, ${from}, ${to})`;
}

/**
 * Interpolate between two OKLCH colors
 * @param color1 - First OKLCH color
 * @param color2 - Second OKLCH color
 * @param t - Interpolation factor (0-1)
 * @returns Interpolated OKLCH color
 */
export function interpolateColors(color1: string, color2: string, t: number): string {
  const parsed1 = parseOKLCH(color1);
  const parsed2 = parseOKLCH(color2);

  if (!parsed1 || !parsed2) return color1;

  const l = parsed1.l + (parsed2.l - parsed1.l) * t;
  const c = parsed1.c + (parsed2.c - parsed1.c) * t;

  // Handle hue interpolation (shortest path around color wheel)
  let h1 = parsed1.h;
  let h2 = parsed2.h;

  if (Math.abs(h2 - h1) > 180) {
    if (h2 > h1) {
      h1 += 360;
    } else {
      h2 += 360;
    }
  }

  let h = h1 + (h2 - h1) * t;
  if (h >= 360) h -= 360;

  return createOKLCH(l, c, h);
}

/**
 * Convert hex color to approximate OKLCH
 * Note: This is a simplified conversion. For production, use a proper color conversion library
 * @param hex - Hex color string
 * @returns Approximate OKLCH color string
 */
export function hexToOKLCH(hex: string): string {
  // Remove # if present
  hex = hex.replace('#', '');

  // Parse hex to RGB
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  // Simplified lightness approximation
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;

  // Simplified chroma and hue (very rough approximation)
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const c = (max - min) * 0.3; // Approximate chroma

  let h = 0;
  if (max === r) {
    h = ((g - b) / (max - min) + 6) % 6;
  } else if (max === g) {
    h = (b - r) / (max - min) + 2;
  } else {
    h = (r - g) / (max - min) + 4;
  }
  h = h * 60;

  return createOKLCH(l, c, h);
}
