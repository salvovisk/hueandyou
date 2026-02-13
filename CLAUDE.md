# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Hue & You** is a color exploration and palette management web app built with Vue 3 and Vite. Users can pick colors, generate color harmonies, save palettes, and export them in various formats.

## Development Commands

```bash
# Start development server (runs on http://localhost:5173/)
npm run dev

# Build for production (outputs to dist/)
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## Technology Stack

- **Vue 3** - Using Composition API with SFC (Single File Components)
- **Vite** - Build tool and dev server
- **localStorage** - Client-side persistence for palettes and preferences
- **The Color API** - External API for professional color harmony generation (https://www.thecolorapi.com/)

## Architecture

### Component Structure

- `App.vue` - Main application container with "Vibrant & Playful" theme styling
- `components/` - Reusable Vue components:
  - `ColorPicker.vue` - Visual color picker with hex input and RGB sliders
  - `ColorHarmonyGenerator.vue` - Generates and displays color harmonies
  - `PaletteCard.vue` - Individual palette display card
  - `SavedPalettes.vue` - Manages saved palette library
  - `ExportModal.vue` - Palette export in multiple formats (CSS, SCSS, JSON, Tailwind, etc.)

### Utilities

- `colorHarmonies.js` - Fetches color schemes from The Color API with caching
- `colorConversion.js` - RGB/HSL/Hex color format conversions
- `colorNaming.js` - Human-readable color name generation
- `localStorage.js` - Centralized localStorage management with error handling

### Data Persistence

All data is stored in localStorage:
- `hue-and-you-palettes` - Saved color palettes
- `hue-and-you-color-schemes` - Cached API responses for harmonies
- `hue-and-you-theme` - User theme preference
- `hue-and-you-preferences` - User preferences

### Color Harmony Generation

The app uses **The Color API** to generate six types of harmonies:
- Complementary, Analogous, Triadic, Tetradic, Split-Complementary, Monochromatic

**Error Handling & Fallback**:
- API requests have a 5-second timeout with 2 retry attempts and exponential backoff
- If the API is unavailable, a local HSL-based algorithm generates harmonies as fallback
- Results from the API are cached in localStorage and memory for offline use
- Fallback colors are not cached to allow retrying the API on next color change

## Known Issues

1. **ESLint Configuration Mismatch**: `eslint.config.js` references React plugins (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) but the project uses Vue 3. The linter may show warnings or not work correctly for Vue files.

2. **README Documentation**: The README.md mentions "React 18" and describes four theme files in `src/themes/`, but the actual implementation uses Vue 3 with a single theme in `App.vue`.

## CSS Architecture

- `index.css` - Global styles and CSS reset
- `App.css` - Main theme styles (Vibrant & Playful design)
- Component-specific styles are embedded in `.vue` files using `<style scoped>`

## API Integration

The Color API is called in `colorHarmonies.js`:
- Base URL: `https://www.thecolorapi.com/scheme`
- Implements dual caching (memory Map + localStorage)
- No API key required (public API)
- Returns color schemes with hex values and color names
