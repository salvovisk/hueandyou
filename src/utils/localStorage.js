/**
 * LocalStorage Utilities
 * Handles data persistence for palettes, projects, and preferences
 */

const STORAGE_KEYS = {
  THEME: 'hue-and-you-theme',
  PALETTES: 'hue-and-you-palettes',
  PROJECTS: 'hue-and-you-projects',
  PREFERENCES: 'hue-and-you-preferences'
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

// Project Management
export function getProjects() {
  return getItem(STORAGE_KEYS.PROJECTS, []);
}

export function saveProject(project) {
  const projects = getProjects();
  const newProject = {
    id: generateId(),
    dateCreated: new Date().toISOString(),
    palettes: [],
    notes: '',
    ...project
  };
  projects.push(newProject);
  setItem(STORAGE_KEYS.PROJECTS, projects);
  return newProject;
}

export function updateProject(id, updates) {
  const projects = getProjects();
  const index = projects.findIndex(p => p.id === id);
  if (index !== -1) {
    projects[index] = { ...projects[index], ...updates };
    setItem(STORAGE_KEYS.PROJECTS, projects);
    return projects[index];
  }
  return null;
}

export function deleteProject(id) {
  const projects = getProjects();
  const filtered = projects.filter(p => p.id !== id);
  setItem(STORAGE_KEYS.PROJECTS, filtered);
}

export function addPaletteToProject(projectId, paletteId) {
  const project = getProjects().find(p => p.id === projectId);
  if (project && !project.palettes.includes(paletteId)) {
    project.palettes.push(paletteId);
    updateProject(projectId, project);
  }
}

export function removePaletteFromProject(projectId, paletteId) {
  const project = getProjects().find(p => p.id === projectId);
  if (project) {
    project.palettes = project.palettes.filter(id => id !== paletteId);
    updateProject(projectId, project);
  }
}

// Preferences Management
export function getPreferences() {
  return getItem(STORAGE_KEYS.PREFERENCES, {
    defaultHarmony: 'complementary',
    showHexLabels: true,
    autoSave: false
  });
}

export function updatePreferences(updates) {
  const preferences = getPreferences();
  const newPreferences = { ...preferences, ...updates };
  setItem(STORAGE_KEYS.PREFERENCES, newPreferences);
  return newPreferences;
}

// Utility Functions
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Export all data for backup
 * @returns {Object} All stored data
 */
export function exportAllData() {
  return {
    theme: getTheme(),
    palettes: getSavedPalettes(),
    projects: getProjects(),
    preferences: getPreferences(),
    exportDate: new Date().toISOString()
  };
}

/**
 * Import data from backup
 * @param {Object} data - Data to import
 */
export function importAllData(data) {
  if (data.theme) setTheme(data.theme);
  if (data.palettes) setItem(STORAGE_KEYS.PALETTES, data.palettes);
  if (data.projects) setItem(STORAGE_KEYS.PROJECTS, data.projects);
  if (data.preferences) setItem(STORAGE_KEYS.PREFERENCES, data.preferences);
}

/**
 * Clear all stored data
 */
export function clearAllData() {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}
