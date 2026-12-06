import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import pkg from './package.json'

export default defineConfig({
  plugins: [react()],
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('react-router') || /[/\\]react[/\\]/.test(id)) {
              return 'vendor-react';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('d3-') || id.includes('react-simple-maps') || id.includes('topojson')) {
              return 'vendor-map';
            }
          }
        },
      },
    },
  },
})
