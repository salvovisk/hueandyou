<template>
  <div :class="['harmony-generator', className]">
    <!-- Loading State -->
    <div v-if="loading" class="harmony-loading">
      <div class="loading-spinner"></div>
      <p>Generating professional color harmonies...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="harmony-error">
      <div class="error-icon">⚠️</div>
      <p class="error-message">{{ error }}</p>
      <p class="error-hint">The harmonies below are generated using a fallback algorithm.</p>
    </div>

    <!-- Harmony Grid -->
    <div v-else class="harmony-grid">
      <PaletteCard
        v-for="[key, harmonyData] in Object.entries(harmonies)"
        :key="key"
        :palette="createPaletteFromHarmony(key, harmonyData)"
        :on-save="onSavePalette"
        :on-export="onExportPalette"
        :is-saved="false"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { getAllHarmonies, getAllHarmoniesSync, preloadHarmonies } from '../utils/colorHarmonies';
import PaletteCard from './PaletteCard.vue';

const props = defineProps({
  baseColor: {
    type: String,
    required: true
  },
  onSavePalette: {
    type: Function,
    default: null
  },
  onExportPalette: {
    type: Function,
    default: null
  },
  className: {
    type: String,
    default: ''
  }
});

const harmonies = ref({});
const loading = ref(true);
const error = ref(null);
let fetchTimeout = null;

// Fetch harmonies for a color with debouncing
const fetchHarmonies = async (color) => {
  // Clear any pending fetch
  if (fetchTimeout) {
    clearTimeout(fetchTimeout);
  }

  // Try to get from cache first (synchronous, immediate)
  const cached = getAllHarmoniesSync(color);
  if (cached) {
    harmonies.value = cached;
    loading.value = false;
    error.value = null;
    return;
  }

  // Show loading state immediately for uncached colors
  loading.value = true;
  error.value = null;

  // Debounce API call by 800ms
  fetchTimeout = setTimeout(async () => {
    try {
      const result = await getAllHarmonies(color);
      harmonies.value = result;
      error.value = null;
    } catch (err) {
      console.error('Failed to fetch harmonies:', err);
      error.value = 'Failed to generate color harmonies. Using fallback.';
    } finally {
      loading.value = false;
      fetchTimeout = null;
    }
  }, 800);
};

// Watch for color changes
watch(() => props.baseColor, (newColor) => {
  fetchHarmonies(newColor);
}, { immediate: true });

// Cleanup on unmount
onBeforeUnmount(() => {
  if (fetchTimeout) {
    clearTimeout(fetchTimeout);
  }
});

// Preload common colors on mount
onMounted(() => {
  // Preload default color if needed
  preloadHarmonies(props.baseColor);
});

const createPaletteFromHarmony = (harmonyKey, harmonyData) => {
  return {
    name: harmonyData.name,
    description: harmonyData.description,
    colors: harmonyData.colors,
    harmonyType: harmonyKey,
    baseColor: props.baseColor
  };
};
</script>
