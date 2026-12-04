import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // three.js (~700 kB min) is one unsplittable library; it is lazy-loaded only on /pc-builder.
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks (cache well across deploys)
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\/](react|react-dom|react-router|react-router-dom|scheduler)[\/]/ },
            { name: 'motion', test: /node_modules[\/](framer-motion|motion-dom|motion-utils)[\/]/ },
            { name: 'lenis', test: /node_modules[\/]lenis[\/]/ },
            { name: 'three', test: /node_modules[\/](three|@react-three|its-fine|suspend-react|react-use-measure)[\/]/ },
          ],
        },
      },
    },
  },
})
