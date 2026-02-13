/**
 * LocalStorage Utilities
 * Handles data persistence for palettes and theme
 */

const STORAGE_KEYS = {
  THEME: 'hue-and-you-theme',
  PALETTES: 'hue-and-you-palettes'
};

/**
 * Generic localStorage getter
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if key doesn't exist
 * @returns {*} Stored value or default
 */
function getItem(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage (${key}):`, error);
    return defaultValue;
  }
}

/**
 * Generic localStorage setter
 * @param {string} key - Storage key
 * @param {*} value - Value to store
 */
function setItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing to localStorage (${key}):`, error);
  }
}

// Theme Management
export function getTheme() {
  return getItem(STORAGE_KEYS.THEME, 'vibrant'); // Memphis as default
}

export function setTheme(theme) {
  setItem(STORAGE_KEYS.THEME, theme);
}

// Palette Management
export function getSavedPalettes() {
  return getItem(STORAGE_KEYS.PALETTES, []);
}

export function savePalette(palette) {
  const palettes = getSavedPalettes();
  const newPalette = {
    id: generateId(),
    dateCreated: new Date().toISOString(),
    ...palette
  };
  palettes.push(newPalette);
  setItem(STORAGE_KEYS.PALETTES, palettes);
  return newPalette;
}

export function updatePalette(id, updates) {
  const palettes = getSavedPalettes();
  const index = palettes.findIndex(p => p.id === id);
  if (index !== -1) {
    palettes[index] = { ...palettes[index], ...updates };
    setItem(STORAGE_KEYS.PALETTES, palettes);
    return palettes[index];
  }
  return null;
}

export function deletePalette(id) {
  const palettes = getSavedPalettes();
  const filtered = palettes.filter(p => p.id !== id);
  setItem(STORAGE_KEYS.PALETTES, filtered);
}

export function getPaletteById(id) {
  const palettes = getSavedPalettes();
  return palettes.find(p => p.id === id);
}

// Utility Functions
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
