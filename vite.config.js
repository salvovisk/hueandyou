import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],

  // Performance optimizations
  server: {
    port: 5175,
    hmr: {
      overlay: true,
    },
    // Enable fast refresh
    watch: {
      usePolling: false,
    },
  },

  // Optimize dependencies
  optimizeDeps: {
    include: ['vue'],
    exclude: [],
  },

  // Build optimizations
  build: {
    target: 'esnext',
    minify: 'esbuild',
    cssMinify: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue'],
        },
      },
    },
  },

  // Esbuild optimizations
  esbuild: {
    logOverride: { 'this-is-undefined-in-esm': 'silent' },
  },
})
