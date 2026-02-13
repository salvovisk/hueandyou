<template>
  <div :class="['harmony-generator', className]">
    <!-- Loading State -->
    <div v-if="loading" class="harmony-loading">
      <div class="loading-spinner"></div>
      <p>Generating professional color harmonies...</p>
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
import { ref, watch, onMounted } from 'vue';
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

const _emit = defineEmits(['save-palette', 'export-palette']);

const harmonies = ref({});
const loading = ref(true);

// Fetch harmonies for a color
const fetchHarmonies = async (color) => {
  // Try to get from cache first (synchronous)
  const cached = getAllHarmoniesSync(color);
  if (cached) {
    harmonies.value = cached;
    loading.value = false;
    return;
  }

  // Fetch from API (asynchronous)
  loading.value = true;
  const result = await getAllHarmonies(color);
  harmonies.value = result;
  loading.value = false;
};

// Watch for color changes
watch(() => props.baseColor, (newColor) => {
  fetchHarmonies(newColor);
}, { immediate: true });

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
