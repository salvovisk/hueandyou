<template>
  <!-- Empty State -->
  <div v-if="palettes.length === 0" :class="['saved-palettes', 'empty', className]">
    <div class="empty-state">
      <p>🎨 No saved palettes yet</p>
      <p class="empty-state-hint">
        Generate some color harmonies and save your favorites!
      </p>
    </div>
  </div>

  <!-- Saved Palettes -->
  <div v-else :class="['saved-palettes', className]">
    <!-- Header -->
    <div class="saved-palettes-header">
      <h2>Saved Palettes</h2>
      <p class="palette-count">
        {{ palettes.length }} palette{{ palettes.length !== 1 ? 's' : '' }}
      </p>
    </div>

    <!-- Search -->
    <div class="search-box">
      <input
        type="text"
        placeholder="Search palettes..."
        v-model="searchTerm"
        class="search-input"
      />
    </div>

    <!-- Palettes Grid -->
    <div class="palettes-grid">
      <div v-if="filteredPalettes.length === 0" class="no-results">
        <p>No palettes match your search</p>
      </div>
      <div
        v-else
        v-for="palette in filteredPalettes"
        :key="palette.id"
        class="saved-palette-item"
      >
        <div v-if="editingId === palette.id" class="edit-palette-name">
          <input
            type="text"
            v-model="editName"
            @keypress.enter="handleSaveEdit"
            class="edit-name-input"
            ref="editInputRef"
          />
          <div class="edit-actions">
            <button @click="handleSaveEdit" class="save-edit-button">
              ✓
            </button>
            <button @click="handleCancelEdit" class="cancel-edit-button">
              ✕
            </button>
          </div>
        </div>
        <div v-else class="palette-name-header">
          <h3 @click="handleStartEdit(palette)" class="editable-name">
            {{ palette.name }}
          </h3>
        </div>
        <PaletteCard
          :palette="palette"
          :on-delete="handleDelete"
          :on-export="onExportPalette"
          :is-saved="true"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue';
import { getSavedPalettes, deletePalette, updatePalette } from '../utils/localStorage';
import { useToast } from '../composables/useToast';
import PaletteCard from './PaletteCard.vue';

defineProps({
  onExportPalette: {
    type: Function,
    default: null
  },
  className: {
    type: String,
    default: ''
  }
});

const palettes = ref([]);
const searchTerm = ref('');
const editingId = ref(null);
const editName = ref('');
const editInputRef = ref(null);
const toast = useToast();

const loadPalettes = () => {
  try {
    const saved = getSavedPalettes();
    palettes.value = saved;
  } catch (err) {
    console.error('Failed to load palettes:', err);
    toast.error('Failed to load saved palettes');
    palettes.value = [];
  }
};

const handleDelete = (id) => {
  try {
    deletePalette(id);
    loadPalettes();
    toast.success('Palette deleted');
  } catch (err) {
    console.error('Failed to delete palette:', err);
    toast.error('Failed to delete palette');
  }
};

const handleStartEdit = async (palette) => {
  editingId.value = palette.id;
  editName.value = palette.name;
  // Focus the input after it's rendered
  await nextTick();
  if (editInputRef.value) {
    if (Array.isArray(editInputRef.value)) {
      editInputRef.value[0]?.focus();
    } else {
      editInputRef.value.focus();
    }
  }
};

const handleSaveEdit = () => {
  if (editingId.value && editName.value.trim()) {
    try {
      updatePalette(editingId.value, { name: editName.value.trim() });
      loadPalettes();
      editingId.value = null;
      editName.value = '';
      toast.success('Palette name updated');
    } catch (err) {
      console.error('Failed to update palette:', err);
      toast.error('Failed to update palette name');
    }
  }
};

const handleCancelEdit = () => {
  editingId.value = null;
  editName.value = '';
};

const filteredPalettes = computed(() => {
  return palettes.value.filter((palette) =>
    palette.name.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
    palette.harmonyType?.toLowerCase().includes(searchTerm.value.toLowerCase())
  );
});

onMounted(() => {
  loadPalettes();
});
</script>
