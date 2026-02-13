# Hue & You

A comprehensive color exploration and management web app for discovering color palettes, finding harmonious color matches, and managing your favorite color combinations.

## Features

### 🎨 **Vibrant & Playful Design**

Features a bold, colorful design with:
- Gradient backgrounds and playful animations
- Joyful interactions and smooth transitions
- Eye-catching color hero section
- Responsive layout optimized for all devices

### 🌈 **Color Harmony Generator**

Generate six types of color harmonies based on color theory:

- **Complementary** - Colors opposite on the color wheel
- **Analogous** - Adjacent colors on the color wheel
- **Triadic** - Three colors evenly spaced
- **Tetradic** - Four colors evenly spaced
- **Split-Complementary** - Base color plus neighbors of its complement
- **Monochromatic** - Variations of the same hue

### 🎯 **Advanced Color Picker**

- Visual color picker
- Hex code input with validation
- RGB sliders
- Quick color presets
- Random color generator

### 💾 **Palette Management**

- Save your favorite palettes
- Edit palette names
- Delete unwanted palettes
- Search and filter saved palettes
- Persistent storage using localStorage

### 📤 **Export Options**

Export your palettes in multiple formats:

- CSS Variables
- SCSS Variables
- JSON
- Hex List
- JavaScript Array
- Tailwind Config

Copy to clipboard or download as a file.

## Technology Stack

- **Vue 3** - Modern Vue with Composition API
- **Vite** - Fast build tool and dev server
- **Scoped CSS** - Component-scoped styling
- **localStorage** - Client-side data persistence
- **The Color API** - Professional color harmony generation

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
   ```bash
   cd hue-and-you
   ```

2. Install dependencies (if not already done):
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173/`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for deployment.

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
hue-and-you/
├── src/
│   ├── App.vue                    # Main app with Vibrant & Playful theme
│   ├── App.css                    # Main theme styling
│   ├── main.js                    # Entry point
│   ├── components/                # Vue components
│   │   ├── ColorPicker.vue
│   │   ├── PaletteCard.vue
│   │   ├── ColorHarmonyGenerator.vue
│   │   ├── SavedPalettes.vue
│   │   └── ExportModal.vue
│   ├── utils/
│   │   ├── colorHarmonies.js     # Color API integration with caching
│   │   ├── colorConversion.js    # RGB/HSL/Hex conversions
│   │   ├── colorNaming.js        # Human-readable color names
│   │   └── localStorage.js       # Storage helpers
│   └── index.css                  # Global styles
├── package.json
└── README.md
```

## Usage

### Creating Color Palettes

1. Use the color picker to select a base color
2. The app automatically generates six different color harmonies
3. Each palette shows the harmony type and color combinations
4. Click on any color to copy its hex code

### Saving Palettes

1. Click the "Save" button on any palette card
2. Your saved palettes appear in the "Saved" section
3. Click on palette names to edit them
4. Use the search bar to find specific palettes

### Exporting Palettes

1. Click the "Export" button on any palette
2. Choose your preferred format (CSS, JSON, etc.)
3. Click "Copy to Clipboard" or "Download File"

## Color Theory

The app uses standard color wheel mathematics to generate harmonies:

- **Complementary**: 180° apart on the color wheel
- **Analogous**: ±30° from the base color
- **Triadic**: 120° apart (0°, 120°, 240°)
- **Tetradic**: 90° apart (0°, 90°, 180°, 270°)
- **Split-Complementary**: Base + colors at 150° and 210°
- **Monochromatic**: Same hue with varying saturation and lightness

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Acknowledgments

- Color theory based on traditional color wheel principles
- Design inspiration from modern color palette tools
- Built with love for color enthusiasts and designers

---

**Enjoy exploring colors with Hue & You!** 🎨
