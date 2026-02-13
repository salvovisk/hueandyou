<template>
  <div :class="['palette-card', className]">
    <!-- Header -->
    <div class="palette-card-header">
      <h3 class="palette-name">{{ palette.name }}</h3>
      <p v-if="palette.description" class="palette-description">
        {{ palette.description }}
      </p>
    </div>

    <!-- Color Swatches -->
    <div class="color-swatches">
      <div
        v-for="(color, index) in palette.colors"
        :key="`${color}-${index}`"
        class="color-swatch"
        :style="{ backgroundColor: color }"
        @click="handleCopyColor(color)"
        @keypress.enter="handleCopyColor(color)"
        @keypress.space.prevent="handleCopyColor(color)"
        :title="`Click to copy ${color}`"
        :aria-label="`Copy color ${color} to clipboard`"
        role="button"
        tabindex="0"
      >
        <div class="color-info">
          <span class="color-hex">{{ color }}</span>
          <span v-if="copied === color" class="copied-indicator" role="status" aria-live="polite">Copied!</span>
        </div>
      </div>
    </div>

    <!-- Actions -->
    <div v-if="showActions" class="palette-actions">
      <button
        v-if="!isSaved && onSave"
        @click="handleSave"
        class="action-button save-button"
      >
        💾 Save
      </button>
      <button
        v-if="isSaved && onDelete"
        @click="handleDelete"
        class="action-button delete-button"
      >
        🗑️ Delete
      </button>
      <button
        v-if="onExport"
        @click="handleExport"
        class="action-button export-button"
      >
        📤 Export
      </button>
    </div>

    <!-- Metadata -->
    <div v-if="palette.dateCreated" class="palette-metadata">
      <small>Created: {{ new Date(palette.dateCreated).toLocaleDateString() }}</small>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useClipboard } from '../composables/useClipboard';
import { useToast } from '../composables/useToast';

const { copy } = useClipboard();
const toast = useToast();

const props = defineProps({
  palette: {
    type: Object,
    required: true
  },
  onSave: {
    type: Function,
    default: null
  },
  onDelete: {
    type: Function,
    default: null
  },
  onExport: {
    type: Function,
    default: null
  },
  showActions: {
    type: Boolean,
    default: true
  },
  isSaved: {
    type: Boolean,
    default: false
  },
  className: {
    type: String,
    default: ''
  }
});

const currentColor = ref(null);

const handleCopyColor = async (color) => {
  const success = await copy(color, {
    successMessage: `Copied ${color} to clipboard`
  });

  if (success) {
    currentColor.value = color;
    setTimeout(() => {
      currentColor.value = null;
    }, 2000);
  }
};

const handleSave = () => {
  if (props.onSave) {
    props.onSave(props.palette);
  }
};

const handleDelete = () => {
  if (props.onDelete) {
    toast.confirm({
      message: 'Are you sure you want to delete this palette?',
      onConfirm: () => {
        props.onDelete(props.palette.id);
        toast.success('Palette deleted');
      }
    });
  }
};

const handleExport = () => {
  if (props.onExport) {
    props.onExport(props.palette);
  }
};
</script>
