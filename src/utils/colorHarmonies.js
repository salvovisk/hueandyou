/**
 * Color Harmony Generation using The Color API
 * Professional color schemes from https://www.thecolorapi.com/
 * With local fallback for offline use
 */

import { hexToHsl, hslToHex } from './colorConversion';
import { HARMONY_TYPES } from './harmonyConstants';
import { LRUCache } from './lruCache';

// LRU cache for color schemes (max 100 entries)
const schemeCache = new LRUCache('hue-and-you-color-schemes', 100);

// API configuration
const API_TIMEOUT = 5000; // 5 seconds
const MAX_RETRIES = 2;

/**
 * Normalize hex color (remove #, convert to lowercase)
 */
const normalizeHex = (hex) => {
  return hex.replace('#', '').toLowerCase();
};

/**
 * Local fallback color generation using HSL color theory
 * Used when API is unavailable
 */
const generateLocalHarmony = (hex, mode, count) => {
  const hsl = hexToHsl(hex);
  const colors = [];

  switch (mode) {
    case 'complement':
      // Complementary: 180° opposite
      colors.push(hex);
      colors.push(hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l));
      break;

    case 'analogic':
      // Analogous: ±30° from base
      colors.push(hslToHex((hsl.h - 30 + 360) % 360, hsl.s, hsl.l));
      colors.push(hex);
      colors.push(hslToHex((hsl.h + 30) % 360, hsl.s, hsl.l));
      break;

    case 'triad':
      // Triadic: 120° apart
      colors.push(hex);
      colors.push(hslToHex((hsl.h + 120) % 360, hsl.s, hsl.l));
      colors.push(hslToHex((hsl.h + 240) % 360, hsl.s, hsl.l));
      break;

    case 'quad':
      // Tetradic: 90° apart
      colors.push(hex);
      colors.push(hslToHex((hsl.h + 90) % 360, hsl.s, hsl.l));
      colors.push(hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l));
      colors.push(hslToHex((hsl.h + 270) % 360, hsl.s, hsl.l));
      break;

    case 'analogic-complement':
      // Split-complementary: base + neighbors of complement
      colors.push(hex);
      colors.push(hslToHex((hsl.h + 150) % 360, hsl.s, hsl.l));
      colors.push(hslToHex((hsl.h + 210) % 360, hsl.s, hsl.l));
      break;

    case 'monochrome':
      // Monochromatic: same hue, varying lightness
      for (let i = 0; i < count; i++) {
        const lightness = 20 + (i * 60 / (count - 1));
        colors.push(hslToHex(hsl.h, hsl.s, lightness));
      }
      break;

    default:
      // Fallback: just return the base color
      colors.push(hex);
  }

  return colors;
};

/**
 * Fetch with timeout
 */
const fetchWithTimeout = async (url, timeout = API_TIMEOUT) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('API request timed out');
    }
    throw error;
  }
};

/**
 * Sleep utility for retry delays
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Fetch color scheme from The Color API with retry and fallback
 * @param {string} hex - Base hex color
 * @param {string} mode - Scheme mode (complement, analogic, triad, quad, monochrome, etc.)
 * @param {number} count - Number of colors to generate (default 5)
 * @returns {Promise<{colors: string[], fromCache: boolean, fromFallback: boolean}>}
 */
const fetchColorScheme = async (hex, mode, count = 5) => {
  const normalized = '#' + normalizeHex(hex);
  const cacheKey = `${normalizeHex(hex)}-${mode}-${count}`;

  // Check cache first
  if (schemeCache.has(cacheKey)) {
    return {
      colors: schemeCache.get(cacheKey),
      fromCache: true,
      fromFallback: false
    };
  }

  let lastError;

  // Try API with retries
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const url = `https://www.thecolorapi.com/scheme?hex=${normalizeHex(hex)}&mode=${mode}&count=${count}`;
      const response = await fetchWithTimeout(url);

      if (!response.ok) {
        throw new Error(`API responded with status ${response.status}`);
      }

      const data = await response.json();
      const colors = data.colors.map(c => c.hex.value);

      // Cache the result (LRU cache auto-persists)
      schemeCache.set(cacheKey, colors);

      return {
        colors,
        fromCache: false,
        fromFallback: false
      };
    } catch (err) {
      lastError = err;
      console.warn(`API attempt ${attempt + 1} failed:`, err.message);

      // Wait before retry (exponential backoff)
      if (attempt < MAX_RETRIES) {
        await sleep(Math.pow(2, attempt) * 500);
      }
    }
  }

  // All retries failed - use local fallback
  console.warn('API unavailable, using local color generation fallback');
  const fallbackColors = generateLocalHarmony(normalized, mode, count);

  // Don't cache fallback results (we want to try API again next time)
  return {
    colors: fallbackColors,
    fromCache: false,
    fromFallback: true,
    error: lastError?.message
  };
};

/**
 * Generate complementary colors (opposite on color wheel)
 */
export async function complementary(baseColor) {
  const result = await fetchColorScheme(baseColor, 'complement', 2);
  return result.colors;
}

/**
 * Generate analogous colors (adjacent colors on wheel)
 */
export async function analogous(baseColor) {
  const result = await fetchColorScheme(baseColor, 'analogic', 3);
  return result.colors;
}

/**
 * Generate triadic colors (3 colors evenly spaced)
 */
export async function triadic(baseColor) {
  const result = await fetchColorScheme(baseColor, 'triad', 3);
  return result.colors;
}

/**
 * Generate tetradic/square colors (4 colors evenly spaced)
 */
export async function tetradic(baseColor) {
  const result = await fetchColorScheme(baseColor, 'quad', 4);
  return result.colors;
}

/**
 * Generate split-complementary colors
 * Using analogic-complement mode from API
 */
export async function splitComplementary(baseColor) {
  const result = await fetchColorScheme(baseColor, 'analogic-complement', 3);
  return result.colors;
}

/**
 * Generate monochromatic colors (same hue, different saturation/lightness)
 */
export async function monochromatic(baseColor) {
  const result = await fetchColorScheme(baseColor, 'monochrome', 5);
  return result.colors;
}

/**
 * Get all harmony types for a base color
 * @param {string} baseColor - Base hex color
 * @returns {Promise<Object>} Object containing all harmony types
 */
export async function getAllHarmonies(baseColor) {
  // Fetch all harmonies in parallel
  const [
    complementaryColors,
    analogousColors,
    triadicColors,
    tetradicColors,
    splitComplementaryColors,
    monochromaticColors
  ] = await Promise.all([
    complementary(baseColor),
    analogous(baseColor),
    triadic(baseColor),
    tetradic(baseColor),
    splitComplementary(baseColor),
    monochromatic(baseColor)
  ]);

  return {
    complementary: {
      ...HARMONY_TYPES.complementary,
      colors: complementaryColors
    },
    analogous: {
      ...HARMONY_TYPES.analogous,
      colors: analogousColors
    },
    triadic: {
      ...HARMONY_TYPES.triadic,
      colors: triadicColors
    },
    tetradic: {
      ...HARMONY_TYPES.tetradic,
      colors: tetradicColors
    },
    splitComplementary: {
      ...HARMONY_TYPES.splitComplementary,
      colors: splitComplementaryColors
    },
    monochromatic: {
      ...HARMONY_TYPES.monochromatic,
      colors: monochromaticColors
    }
  };
}

/**
 * Get synchronous harmonies from cache (returns null if not cached)
 * @param {string} baseColor - Base hex color
 * @returns {Object|null} Cached harmonies or null
 */
export function getAllHarmoniesSync(baseColor) {
  const normalized = normalizeHex(baseColor);

  // Check if all harmony types are cached
  const modes = {
    complementary: 'complement-2',
    analogous: 'analogic-3',
    triadic: 'triad-3',
    tetradic: 'quad-4',
    splitComplementary: 'analogic-complement-3',
    monochromatic: 'monochrome-5'
  };

  const allCached = Object.values(modes).every(mode => {
    const cacheKey = `${normalized}-${mode.split('-')[0]}-${mode.split('-')[1]}`;
    return schemeCache.has(cacheKey);
  });

  if (!allCached) {
    return null;
  }

  // Build result from cache
  const result = {};
  Object.entries(modes).forEach(([harmonyType, mode]) => {
    const [modeStr, count] = mode.split('-');
    const cacheKey = `${normalized}-${modeStr}-${count}`;
    const colors = schemeCache.get(cacheKey);

    result[harmonyType] = {
      ...HARMONY_TYPES[harmonyType],
      colors: colors
    };
  });

  return result;
}

/**
 * Preload harmonies for a color into cache
 * @param {string} baseColor - Base hex color
 */
export async function preloadHarmonies(baseColor) {
  await getAllHarmonies(baseColor);
}

/**
 * Clear the harmony cache
 */
export function clearHarmonyCache() {
  schemeCache.clear();
}
