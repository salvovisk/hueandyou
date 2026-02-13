<template>
  <div class="vibrant-playful-theme">
    <!-- Header -->
    <header class="vp-header">
      <div class="vp-header-content">
        <h1 class="vp-title">
          <span class="title-hue">Hue</span>
          <span class="title-ampersand">&</span>
          <span class="title-you">You</span>
        </h1>
        <p class="vp-tagline">Discover your perfect color palette!</p>
      </div>
      <div class="vp-header-actions">
        <button @click="showSaved = !showSaved" class="vp-button saved-button">
          💾 {{ showSaved ? 'Hide' : 'Show' }} Saved
        </button>
      </div>
    </header>

    <div class="vp-container">
      <!-- Main Content -->
      <div class="vp-main">
        <!-- Color Picker Section -->
        <section class="vp-section picker-section">
          <h2 class="vp-section-title">Pick Your Base Color</h2>
          <ColorPicker
            v-model="baseColor"
            class="vp-color-picker"
          />
        </section>

        <!-- Harmonies Section -->
        <section class="vp-section harmonies-section">
          <h2 class="vp-section-title">Color Harmonies</h2>
          <ColorHarmonyGenerator
            :base-color="baseColor"
            :on-save-palette="handleSavePalette"
            :on-export-palette="handleExportPalette"
            class="vp-harmonies"
          />
        </section>
      </div>

      <!-- Sidebar -->
      <aside v-if="showSaved" class="vp-sidebar">
        <SavedPalettes
          :on-export-palette="handleExportPalette"
          class="vp-saved-palettes"
        />
      </aside>
    </div>

    <!-- Export Modal -->
    <ExportModal
      v-if="exportPalette"
      :palette="exportPalette"
      :on-close="() => exportPalette = null"
      class="vp-export-modal"
    />

    <!-- Toast Notifications -->
    <ToastContainer />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import ColorPicker from './components/ColorPicker.vue';
import ColorHarmonyGenerator from './components/ColorHarmonyGenerator.vue';
import SavedPalettes from './components/SavedPalettes.vue';
import ExportModal from './components/ExportModal.vue';
import ToastContainer from './components/ToastContainer.vue';
import { savePalette } from './utils/localStorage';
import { useToast } from './composables/useToast';

const baseColor = ref('#FF006E'); // Memphis Pink - vibrant default!
const showSaved = ref(false);
const exportPalette = ref(null);
const toast = useToast();

const handleSavePalette = (palette) => {
  savePalette(palette);
  toast.success(`Palette "${palette.name}" saved!`);
};

const handleExportPalette = (palette) => {
  exportPalette.value = palette;
};
</script>
