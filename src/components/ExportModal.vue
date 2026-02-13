<template>
  <div
    v-if="palette"
    :class="['export-modal-overlay', className]"
    @click="handleClose"
    role="dialog"
    aria-modal="true"
    aria-labelledby="export-modal-title"
  >
    <div class="export-modal" @click.stop>
      <!-- Header -->
      <div class="export-modal-header">
        <h2 id="export-modal-title">Export Palette</h2>
        <button @click="handleClose" class="close-button" aria-label="Close export modal">
          <span aria-hidden="true">✕</span>
          <span class="sr-only">Close</span>
        </button>
      </div>

      <!-- Palette Preview -->
      <div class="export-palette-preview">
        <h3>{{ palette.name }}</h3>
        <div class="export-color-swatches">
          <div
            v-for="(color, i) in palette.colors"
            :key="i"
            class="export-color-swatch"
            :style="{ backgroundColor: color }"
            :title="color"
          />
        </div>
      </div>

      <!-- Format Selector -->
      <div class="export-format-selector">
        <label for="export-format">Export Format</label>
        <select
          id="export-format"
          v-model="exportFormat"
          class="format-select"
        >
          <option value="css">CSS Variables</option>
          <option value="scss">SCSS Variables</option>
          <option value="json">JSON</option>
          <option value="hex">Hex List</option>
          <option value="array">JavaScript Array</option>
          <option value="tailwind">Tailwind Config</option>
        </select>
      </div>

      <!-- Export Preview -->
      <div class="export-preview">
        <pre class="export-code">{{ exportContent }}</pre>
      </div>

      <!-- Actions -->
      <div class="export-actions">
        <button @click="handleCopy" class="copy-button">
          {{ copied ? '✓ Copied!' : '📋 Copy to Clipboard' }}
        </button>
        <button @click="handleDownload" class="download-button">
          💾 Download File
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useClipboard } from '../composables/useClipboard';
import { useToast } from '../composables/useToast';

const { copied, copy } = useClipboard({ showToast: false });
const toast = useToast();

const props = defineProps({
  palette: {
    type: Object,
    default: null
  },
  onClose: {
    type: Function,
    default: null
  },
  className: {
    type: String,
    default: ''
  }
});

const exportFormat = ref('css');

const generateExportContent = () => {
  if (!props.palette) return '';

  switch (exportFormat.value) {
    case 'css':
      return props.palette.colors
        .map((color, i) => `  --color-${i + 1}: ${color};`)
        .join('\n');

    case 'scss':
      return props.palette.colors
        .map((color, i) => `$color-${i + 1}: ${color};`)
        .join('\n');

    case 'json':
      return JSON.stringify(props.palette.colors, null, 2);

    case 'hex':
      return props.palette.colors.join('\n');

    case 'array':
      return `const colors = ${JSON.stringify(props.palette.colors, null, 2)};`;

    case 'tailwind':
      const tailwindColors = props.palette.colors.reduce((acc, color, i) => {
        acc[`palette-${i + 1}`] = color;
        return acc;
      }, {});
      return JSON.stringify({ colors: tailwindColors }, null, 2);

    default:
      return '';
  }
};

const exportContent = computed(() => generateExportContent());

const handleCopy = async () => {
  try {
    const content = exportContent.value; // Use cached computed value
    const success = await copy(content);
    if (success) {
      toast.success('Copied to clipboard!');
    }
  } catch (err) {
    console.error('Failed to copy to clipboard:', err);
    toast.error('Failed to copy to clipboard');
  }
};

const handleDownload = () => {
  try {
    const content = exportContent.value; // Use cached computed value
    const extensions = {
      css: 'css',
      scss: 'scss',
      json: 'json',
      hex: 'txt',
      array: 'js',
      tailwind: 'json'
    };

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${props.palette.name.replace(/\s+/g, '-').toLowerCase()}.${extensions[exportFormat.value]}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('File downloaded!');
  } catch (err) {
    console.error('Failed to download file:', err);
    toast.error('Failed to download file');
  }
};

const handleClose = () => {
  if (props.onClose) {
    props.onClose();
  }
  emit('close');
};
</script>
