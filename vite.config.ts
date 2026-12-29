import { defineConfig } from 'vite'

export default defineConfig({
  root: 'example',
  base: './',
  build: { outDir: '../dist', emptyOutDir: true, chunkSizeWarningLimit: 800 },
  // React Native Web reads a few names from the Node global.
  define: { global: 'globalThis' },
  resolve: {
    alias: [
      { find: /^react-native$/, replacement: 'react-native-web' },
      { find: /^lucide-react-native$/, replacement: 'lucide-react' },
    ],
    // Take the web version of a file before the native one.
    extensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.web.js', '.js', '.jsx', '.json', '.mjs'],
  },
})
