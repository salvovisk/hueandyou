// Color naming utility using The Color API
// https://www.thecolorapi.com/

// In-memory cache to avoid repeated API calls
const colorNameCache = new Map();

// localStorage cache key
const CACHE_KEY = 'hue-and-you-color-names';

// Load cache from localStorage on init
const loadCacheFromStorage = () => {
  try {
    const stored = localStorage.getItem(CACHE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      Object.entries(parsed).forEach(([hex, name]) => {
        colorNameCache.set(hex.toLowerCase(), name);
      });
    }
  } catch (err) {
    console.warn('Failed to load color name cache:', err);
  }
};

// Save cache to localStorage
const saveCacheToStorage = () => {
  try {
    const cacheObject = {};
    colorNameCache.forEach((name, hex) => {
      cacheObject[hex] = name;
    });
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheObject));
  } catch (err) {
    console.warn('Failed to save color name cache:', err);
  }
};

// Initialize cache
loadCacheFromStorage();

/**
 * Normalize hex color (remove #, convert to lowercase)
 * @param {string} hex - Hex color code
 * @returns {string} Normalized hex without #
 */
const normalizeHex = (hex) => {
  return hex.replace('#', '').toLowerCase();
};

/**
 * Fetch color name from The Color API
 * @param {string} hex - Hex color code (with or without #)
 * @returns {Promise<string>} Color name
 */
export const getColorName = async (hex) => {
  const normalized = normalizeHex(hex);

  // Check cache first
  if (colorNameCache.has(normalized)) {
    return colorNameCache.get(normalized);
  }

  try {
    // Fetch from API
    const response = await fetch(`https://www.thecolorapi.com/id?hex=${normalized}`);

    if (!response.ok) {
      throw new Error(`API responded with status ${response.status}`);
    }

    const data = await response.json();
    const colorName = data.name?.value || 'Unknown';

    // Cache the result
    colorNameCache.set(normalized, colorName);
    saveCacheToStorage();

    return colorName;
  } catch (err) {
    console.error('Failed to fetch color name:', err);
    // Return a fallback name
    return 'Color';
  }
};

/**
 * Fetch color names for multiple colors in parallel
 * @param {string[]} hexColors - Array of hex color codes
 * @returns {Promise<Object>} Map of hex -> name
 */
export const getColorNames = async (hexColors) => {
  const promises = hexColors.map(async (hex) => {
    const name = await getColorName(hex);
    return { hex, name };
  });

  const results = await Promise.all(promises);

  return results.reduce((acc, { hex, name }) => {
    acc[hex] = name;
    return acc;
  }, {});
};

/**
 * Get color name synchronously from cache (returns null if not cached)
 * @param {string} hex - Hex color code
 * @returns {string|null} Color name or null
 */
export const getColorNameSync = (hex) => {
  const normalized = normalizeHex(hex);
  return colorNameCache.get(normalized) || null;
};

/**
 * Preload common colors into cache
 */
export const preloadCommonColors = async () => {
  const commonColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52B788',
    '#E63946', '#457B9D', '#1D3557', '#F4A261', '#2A9D8F',
    // Memphis colors
    '#FF006E', '#00B4D8', '#FFBE0B', '#06FFA5', '#FB5607', '#8338EC'
  ];

  await getColorNames(commonColors);
};

/**
 * Clear the color name cache
 */
export const clearColorNameCache = () => {
  colorNameCache.clear();
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch (err) {
    console.warn('Failed to clear cache from localStorage:', err);
  }
};
