<template>
  <div class="memphis-color-picker">
    <!-- Hidden native color input -->
    <input
      ref="colorInputRef"
      type="color"
      :value="modelValue"
      @input="handleColorPickerChange"
      class="hidden-color-input"
    />

    <!-- HERO COLOR DISPLAY -->
    <div class="color-hero" @click="openColorPicker">
      <!-- Main color swatch with Memphis border -->
      <div class="color-swatch-container">
        <div
          class="color-swatch-main"
          :style="{ backgroundColor: modelValue }"
        >
          <!-- Animated geometric decorations -->
          <div class="deco-circle"></div>
          <div class="deco-triangle"></div>
          <div class="deco-square"></div>

          <!-- Squiggle pattern -->
          <svg class="squiggle-pattern" viewBox="0 0 200 100">
            <path d="M0,50 Q25,20 50,50 T100,50 T150,50 T200,50"
                  stroke="rgba(0,0,0,0.1)"
                  fill="none"
                  stroke-width="3"/>
          </svg>
        </div>

        <!-- Corner accent -->
        <div class="corner-accent"></div>
      </div>

      <!-- Color info overlay -->
      <div class="color-info-badge">
        <div class="color-name">
          <span v-if="colorName">{{ colorName }}</span>
          <span v-else class="loading-dots">Loading<span>.</span><span>.</span><span>.</span></span>
        </div>
        <div class="color-hex">{{ modelValue }}</div>
        <div class="click-hint">👆 Click to pick</div>
      </div>
    </div>

    <!-- MEMPHIS PRESETS -->
    <div class="presets-section">
      <h3 class="section-title">
        <span class="title-icon">🎨</span>
        Memphis Palette
      </h3>
      <div class="preset-grid">
        <button
          v-for="color in MEMPHIS_COLORS"
          :key="color"
          :class="['preset-btn', { active: modelValue.toUpperCase() === color.toUpperCase() }]"
          :style="{ '--preset-color': color }"
          @click="handlePresetClick(color)"
          :aria-label="`Select ${color}`"
        >
          <span class="preset-inner" :style="{ backgroundColor: color }"></span>
          <span v-if="modelValue.toUpperCase() === color.toUpperCase()" class="active-marker">✓</span>
        </button>
      </div>
    </div>

    <!-- HEX INPUT -->
    <div class="hex-input-section">
      <label for="hex-input" class="section-title">
        <span class="title-icon">⌨️</span>
        Hex Code
      </label>
      <div class="hex-input-wrapper">
        <input
          id="hex-input"
          type="text"
          v-model="hexInput"
          @input="handleHexChange"
          placeholder="#FF006E"
          :class="['hex-input', { invalid: !isValidHex(hexInput) && hexInput }]"
          spellcheck="false"
        />
        <div v-if="!isValidHex(hexInput) && hexInput" class="input-error">
          Invalid hex!
        </div>
      </div>
    </div>

    <!-- RGB SLIDERS -->
    <div class="sliders-section">
      <h3 class="section-title">
        <span class="title-icon">🎚️</span>
        RGB Values
      </h3>

      <div class="slider-group">
        <div class="slider-header">
          <label for="r-slider">Red</label>
          <span class="slider-value">{{ rgb.r }}</span>
        </div>
        <div class="slider-track-wrapper">
          <input
            id="r-slider"
            type="range"
            min="0"
            max="255"
            :value="rgb.r"
            @input="(e) => handleRgbInput('r', e.target.value)"
            @change="(e) => handleRgbChange('r', e.target.value)"
            class="memphis-slider"
            style="--slider-color: #FF006E"
          />
          <div class="slider-track" style="--track-color: #FF006E"></div>
        </div>
      </div>

      <div class="slider-group">
        <div class="slider-header">
          <label for="g-slider">Green</label>
          <span class="slider-value">{{ rgb.g }}</span>
        </div>
        <div class="slider-track-wrapper">
          <input
            id="g-slider"
            type="range"
            min="0"
            max="255"
            :value="rgb.g"
            @input="(e) => handleRgbInput('g', e.target.value)"
            @change="(e) => handleRgbChange('g', e.target.value)"
            class="memphis-slider"
            style="--slider-color: #06FFA5"
          />
          <div class="slider-track" style="--track-color: #06FFA5"></div>
        </div>
      </div>

      <div class="slider-group">
        <div class="slider-header">
          <label for="b-slider">Blue</label>
          <span class="slider-value">{{ rgb.b }}</span>
        </div>
        <div class="slider-track-wrapper">
          <input
            id="b-slider"
            type="range"
            min="0"
            max="255"
            :value="rgb.b"
            @input="(e) => handleRgbInput('b', e.target.value)"
            @change="(e) => handleRgbChange('b', e.target.value)"
            class="memphis-slider"
            style="--slider-color: #00B4D8"
          />
          <div class="slider-track" style="--track-color: #00B4D8"></div>
        </div>
      </div>
    </div>

    <!-- RANDOM BUTTON -->
    <button @click="handleRandomColor" class="random-btn">
      <span class="btn-icon">🎲</span>
      <span class="btn-text">Surprise Me!</span>
      <div class="btn-decoration"></div>
    </button>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { hexToRgb, rgbToHex, isValidHex, normalizeHex, randomHexColor } from '../utils/colorConversion';
import { getColorName, getColorNameSync } from '../utils/colorNaming';

// Memphis Milano color palette
const MEMPHIS_COLORS = [
  '#FF006E', // Pink
  '#00B4D8', // Blue
  '#FFBE0B', // Yellow
  '#06FFA5', // Mint
  '#FB5607', // Coral
  '#8338EC', // Purple
];

const props = defineProps({
  modelValue: {
    type: String,
    default: '#FF006E'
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
let colorNameTimeout = null;

// Debounced color name fetching - waits 1.4s after user stops interacting
const fetchColorName = (hex) => {
  // Clear any pending timeout
  if (colorNameTimeout) {
    clearTimeout(colorNameTimeout);
  }

  // Check cache immediately (synchronous, fast)
  const cachedName = getColorNameSync(hex);
  if (cachedName) {
    colorName.value = cachedName;
    return;
  }

  // For uncached colors, debounce the API call
  colorName.value = null;
  colorNameTimeout = setTimeout(async () => {
    const name = await getColorName(hex);
    colorName.value = name;
    colorNameTimeout = null;
  }, 1400); // Wait 1.4s after user stops moving slider
};

// Watch for external prop changes (sync UI state only)
watch(() => props.modelValue, (newValue) => {
  hexInput.value = newValue;
  rgb.value = hexToRgb(newValue);
  // Don't fetch color name here - it's already fetched in emitChange
  // This prevents duplicate API calls
});

onMounted(() => {
  // Removed preloadCommonColors() - was making 21 API calls on mount!
  // Colors will be cached naturally as users interact with them
  fetchColorName(props.modelValue);
});

// Cleanup timeout on unmount
onBeforeUnmount(() => {
  if (colorNameTimeout) {
    clearTimeout(colorNameTimeout);
  }
});

const handleHexChange = () => {
  if (isValidHex(hexInput.value)) {
    const normalized = normalizeHex(hexInput.value);
    rgb.value = hexToRgb(normalized);
    emitChange(normalized);
  }
};

// Immediate visual feedback while dragging - no API call
const handleRgbInput = (channel, newValue) => {
  const newRgb = { ...rgb.value, [channel]: parseInt(newValue) };
  rgb.value = newRgb;
  const hex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
  hexInput.value = hex;
  // Update UI immediately, but don't emit to parent or call API
};

// Called when user stops dragging - emit to parent and fetch color name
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
  colorInputRef.value?.click();
};

const emitChange = (color) => {
  emit('update:modelValue', color);
  fetchColorName(color);
};
</script>

<style scoped>
.memphis-color-picker {
  width: 100%;
  max-width: 500px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.hidden-color-input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

/* ===== HERO COLOR DISPLAY ===== */
.color-hero {
  position: relative;
  cursor: pointer;
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.color-hero:hover {
  transform: scale(1.02);
}

.color-hero:active {
  transform: scale(0.98);
}

.color-swatch-container {
  position: relative;
  width: 100%;
  aspect-ratio: 16/9;
  background: var(--memphis-white);
  border: 4px solid var(--memphis-black);
  box-shadow: 8px 8px 0 var(--memphis-black);
  overflow: hidden;
}

.color-swatch-main {
  width: 100%;
  height: 100%;
  position: relative;
  transition: all 0.3s ease;
}

/* Decorative geometric shapes */
.deco-circle {
  position: absolute;
  width: 80px;
  height: 80px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  top: -20px;
  right: 60px;
  animation: float-deco 4s ease-in-out infinite;
}

.deco-triangle {
  position: absolute;
  width: 0;
  height: 0;
  border-left: 40px solid transparent;
  border-right: 40px solid transparent;
  border-bottom: 70px solid rgba(0, 0, 0, 0.1);
  bottom: -20px;
  left: 40px;
  animation: rotate-deco 6s linear infinite;
}

.deco-square {
  position: absolute;
  width: 60px;
  height: 60px;
  background: rgba(0, 0, 0, 0.1);
  transform: rotate(45deg);
  bottom: 40px;
  right: -20px;
  animation: pulse-deco 3s ease-in-out infinite;
}

@keyframes float-deco {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-15px) rotate(15deg); }
}

@keyframes rotate-deco {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes pulse-deco {
  0%, 100% { transform: rotate(45deg) scale(1); }
  50% { transform: rotate(45deg) scale(1.15); }
}

.squiggle-pattern {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  opacity: 0.3;
}

.corner-accent {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 60px;
  height: 60px;
  background: var(--memphis-yellow);
  border: 4px solid var(--memphis-black);
  transform: rotate(45deg);
}

.color-info-badge {
  position: absolute;
  bottom: 16px;
  left: 16px;
  background: var(--memphis-white);
  border: 4px solid var(--memphis-black);
  box-shadow: 4px 4px 0 var(--memphis-black);
  padding: 12px 16px;
  min-width: 200px;
}

.color-name {
  font-family: var(--font-display);
  font-size: 18px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
  color: var(--memphis-black);
}

.loading-dots span {
  animation: blink 1.4s infinite;
}

.loading-dots span:nth-child(2) {
  animation-delay: 0.2s;
}

.loading-dots span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes blink {
  0%, 100% { opacity: 0.2; }
  50% { opacity: 1; }
}

.color-hex {
  font-family: 'Courier New', monospace;
  font-size: 16px;
  font-weight: 700;
  color: var(--memphis-black);
  margin-bottom: 4px;
}

.click-hint {
  font-family: var(--font-body);
  font-size: 12px;
  color: var(--memphis-black);
  opacity: 0.6;
}

/* ===== SECTION TITLES ===== */
.section-title {
  font-family: var(--font-display);
  font-size: 16px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--memphis-black);
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.title-icon {
  font-size: 20px;
}

/* ===== MEMPHIS PRESETS ===== */
.presets-section {
  width: 100%;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
}

.preset-btn {
  position: relative;
  aspect-ratio: 1;
  background: var(--memphis-white);
  border: 4px solid var(--memphis-black);
  cursor: pointer;
  padding: 6px;
  transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 4px 4px 0 var(--memphis-black);
}

.preset-btn:hover {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 var(--memphis-black);
}

.preset-btn:active {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0 var(--memphis-black);
}

.preset-btn.active {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0 var(--memphis-black);
}

.preset-inner {
  display: block;
  width: 100%;
  height: 100%;
  border: 2px solid var(--memphis-black);
}

.active-marker {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 24px;
  color: var(--memphis-white);
  text-shadow: 2px 2px 0 var(--memphis-black);
  animation: pop-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes pop-in {
  0% { transform: translate(-50%, -50%) scale(0) rotate(-180deg); }
  100% { transform: translate(-50%, -50%) scale(1) rotate(0deg); }
}

/* ===== HEX INPUT ===== */
.hex-input-section {
  width: 100%;
}

.hex-input-wrapper {
  position: relative;
}

.hex-input {
  width: 100%;
  padding: 14px 16px;
  font-family: 'Courier New', monospace;
  font-size: 18px;
  font-weight: 700;
  text-transform: uppercase;
  background: var(--memphis-white);
  border: 4px solid var(--memphis-black);
  box-shadow: 4px 4px 0 var(--memphis-black);
  color: var(--memphis-black);
  transition: all 0.2s ease;
}

.hex-input:focus {
  outline: none;
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 var(--memphis-black);
}

.hex-input.invalid {
  border-color: var(--memphis-coral);
  animation: shake 0.4s ease;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-8px); }
  75% { transform: translateX(8px); }
}

.input-error {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 700;
  color: var(--memphis-coral);
}

/* ===== RGB SLIDERS ===== */
.sliders-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.slider-group {
  width: 100%;
}

.slider-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.slider-header label {
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--memphis-black);
}

.slider-value {
  font-family: 'Courier New', monospace;
  font-size: 16px;
  font-weight: 700;
  background: var(--memphis-black);
  color: var(--memphis-white);
  padding: 4px 12px;
  border: 2px solid var(--memphis-black);
  min-width: 60px;
  text-align: center;
}

.slider-track-wrapper {
  position: relative;
  height: 40px;
  display: flex;
  align-items: center;
}

.slider-track {
  position: absolute;
  width: 100%;
  height: 100%;
  background: var(--memphis-white);
  border: 4px solid var(--memphis-black);
  box-shadow: 4px 4px 0 var(--memphis-black);
  pointer-events: none;

  /* Striped pattern */
  background-image: repeating-linear-gradient(
    45deg,
    transparent,
    transparent 8px,
    rgba(0, 0, 0, 0.05) 8px,
    rgba(0, 0, 0, 0.05) 16px
  );
}

.memphis-slider {
  position: relative;
  width: 100%;
  height: 100%;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  cursor: pointer;
  z-index: 1;
}

.memphis-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 32px;
  height: 32px;
  background: var(--slider-color);
  border: 4px solid var(--memphis-black);
  box-shadow: 2px 2px 0 var(--memphis-black);
  cursor: grab;
  transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.memphis-slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.memphis-slider::-webkit-slider-thumb:active {
  cursor: grabbing;
  transform: scale(1.1) rotate(45deg);
}

.memphis-slider::-moz-range-thumb {
  width: 28px;
  height: 28px;
  background: var(--slider-color);
  border: 4px solid var(--memphis-black);
  box-shadow: 2px 2px 0 var(--memphis-black);
  cursor: grab;
  transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.memphis-slider::-moz-range-thumb:hover {
  transform: scale(1.2);
}

.memphis-slider::-moz-range-thumb:active {
  cursor: grabbing;
  transform: scale(1.1) rotate(45deg);
}

/* ===== RANDOM BUTTON ===== */
.random-btn {
  position: relative;
  width: 100%;
  padding: 18px 24px;
  background: var(--memphis-pink);
  border: 4px solid var(--memphis-black);
  box-shadow: 6px 6px 0 var(--memphis-black);
  cursor: pointer;
  overflow: hidden;
  transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.random-btn:hover {
  transform: translate(-2px, -2px);
  box-shadow: 8px 8px 0 var(--memphis-black);
}

.random-btn:active {
  transform: translate(3px, 3px);
  box-shadow: 3px 3px 0 var(--memphis-black);
}

.btn-icon {
  font-size: 28px;
  animation: dice-roll 2s ease-in-out infinite;
}

@keyframes dice-roll {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-20deg); }
  75% { transform: rotate(20deg); }
}

.btn-text {
  font-family: var(--font-display);
  font-size: 20px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--memphis-white);
  text-shadow: 2px 2px 0 var(--memphis-black);
}

.btn-decoration {
  position: absolute;
  bottom: -10px;
  right: -10px;
  width: 80px;
  height: 80px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  pointer-events: none;
}

/* Responsive */
@media (max-width: 480px) {
  .preset-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .color-info-badge {
    min-width: 150px;
    padding: 8px 12px;
  }

  .color-name {
    font-size: 14px;
  }

  .btn-text {
    font-size: 16px;
  }
}
</style>
