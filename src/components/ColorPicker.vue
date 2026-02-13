<template>
  <div :class="['color-picker', className]">
    <!-- Hidden Color Input -->
    <input
      ref="colorInputRef"
      type="color"
      :value="modelValue"
      @input="handleColorPickerChange"
      class="color-picker-input"
    />

    <!-- Color Hero Card - Bold Memphis Display -->
    <div class="color-hero-card" @click="openColorPicker">
      <!-- Main Color Swatch -->
      <div
        class="color-hero-swatch"
        :style="{ backgroundColor: modelValue }"
      >
        <!-- Decorative Corner Shape -->
        <div class="hero-corner-shape"></div>

        <!-- Floating Geometric Decorations -->
        <div class="hero-decoration circle"></div>
        <div class="hero-decoration triangle"></div>
        <div class="hero-decoration square"></div>
      </div>

      <!-- Color Info Overlay -->
      <div class="color-hero-info">
        <!-- Color Name -->
        <div class="color-hero-name">
          <span v-if="colorName">{{ colorName }}</span>
          <span v-else class="loading-text">Loading...</span>
        </div>

        <!-- Hex Display -->
        <div class="color-hero-hex">
          {{ modelValue }}
        </div>

        <!-- Click Hint -->
        <div class="color-hero-hint">
          Click to pick
        </div>
      </div>
    </div>

    <!-- Quick Hex Input -->
    <div class="hex-quick-input">
      <label for="hex-input">
        <span class="label-icon">⌨️</span>
        Type Hex
      </label>
      <input
        id="hex-input"
        type="text"
        v-model="hexInput"
        @input="handleHexChange"
        placeholder="#FF6B6B"
        :class="['hex-input', { invalid: !isValidHex(hexInput) && hexInput }]"
      />
    </div>

    <!-- RGB Sliders -->
    <div class="rgb-sliders">
      <div class="slider-group">
        <label for="r-slider">
          R: <span class="slider-value">{{ rgb.r }}</span>
        </label>
        <input
          id="r-slider"
          type="range"
          min="0"
          max="255"
          :value="rgb.r"
          @input="(e) => handleRgbChange('r', e.target.value)"
          class="slider slider-red"
        />
      </div>

      <div class="slider-group">
        <label for="g-slider">
          G: <span class="slider-value">{{ rgb.g }}</span>
        </label>
        <input
          id="g-slider"
          type="range"
          min="0"
          max="255"
          :value="rgb.g"
          @input="(e) => handleRgbChange('g', e.target.value)"
          class="slider slider-green"
        />
      </div>

      <div class="slider-group">
        <label for="b-slider">
          B: <span class="slider-value">{{ rgb.b }}</span>
        </label>
        <input
          id="b-slider"
          type="range"
          min="0"
          max="255"
          :value="rgb.b"
          @input="(e) => handleRgbChange('b', e.target.value)"
          class="slider slider-blue"
        />
      </div>
    </div>

    <!-- Random Button -->
    <button @click="handleRandomColor" class="random-button">
      🎲 Random Color
    </button>

    <!-- Quick Presets -->
    <div class="color-presets">
      <label>Quick Presets</label>
      <div class="preset-grid">
        <button
          v-for="color in PRESET_COLORS"
          :key="color"
          :class="['preset-swatch', { active: modelValue === color }]"
          :style="{ backgroundColor: color }"
          @click="handlePresetClick(color)"
          :title="color"
          :aria-label="`Select color ${color}`"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { hexToRgb, rgbToHex, isValidHex, normalizeHex, randomHexColor } from '../utils/colorConversion';
import { getColorName, getColorNameSync, preloadCommonColors } from '../utils/colorNaming';

const PRESET_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
  '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52B788',
  '#E63946', '#457B9D', '#1D3557', '#F4A261', '#2A9D8F'
];

const props = defineProps({
  modelValue: {
    type: String,
    default: '#FF6B6B'
  },
  onChange: {
    type: Function,
    default: null
  },
  className: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:modelValue']);

const colorInputRef = ref(null);
const hexInput = ref(props.modelValue);
const rgb = ref(hexToRgb(props.modelValue));
const colorName = ref(null);

// Fetch color name for current color
const fetchColorName = async (hex) => {
  // Try to get from cache first (synchronous)
  const cachedName = getColorNameSync(hex);
  if (cachedName) {
    colorName.value = cachedName;
    return;
  }

  // Fetch from API (asynchronous)
  colorName.value = null; // Show loading state
  const name = await getColorName(hex);
  colorName.value = name;
};

// Watch for external value changes
watch(() => props.modelValue, (newValue) => {
  hexInput.value = newValue;
  rgb.value = hexToRgb(newValue);
  fetchColorName(newValue);
});

// Preload common colors and fetch name for initial color
onMounted(async () => {
  preloadCommonColors(); // Fire and forget
  await fetchColorName(props.modelValue);
});

const handleHexChange = () => {
  const input = hexInput.value;

  if (isValidHex(input)) {
    const normalized = normalizeHex(input);
    rgb.value = hexToRgb(normalized);
    emitChange(normalized);
  }
};

const handleRgbChange = (channel, newValue) => {
  const newRgb = { ...rgb.value, [channel]: parseInt(newValue) };
  rgb.value = newRgb;
  const hex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
  hexInput.value = hex;
  emitChange(hex);
};

const handleColorPickerChange = (e) => {
  const hex = e.target.value;
  hexInput.value = hex;
  rgb.value = hexToRgb(hex);
  emitChange(hex);
};

const handleRandomColor = () => {
  const randomColor = randomHexColor();
  hexInput.value = randomColor;
  rgb.value = hexToRgb(randomColor);
  emitChange(randomColor);
};

const handlePresetClick = (color) => {
  hexInput.value = color;
  rgb.value = hexToRgb(color);
  emitChange(color);
};

const openColorPicker = () => {
  if (colorInputRef.value) {
    colorInputRef.value.click();
  }
};

const emitChange = (color) => {
  if (props.onChange) {
    props.onChange(color);
  }
  emit('update:modelValue', color);
  fetchColorName(color); // Fetch name for new color
};
</script>
